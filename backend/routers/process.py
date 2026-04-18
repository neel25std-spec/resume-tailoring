"""Process router — orchestrates the full tailoring pipeline and exposes status."""

import asyncio
import traceback

from fastapi import APIRouter, HTTPException, BackgroundTasks

from routers.upload import get_jobs_store, persist_jobs_store
from services.parser import parse_document
from services.structurer import structure_resume
from services.optimizer import optimize_resume
from services.ats_validator import validate_ats_compliance
from services.pdf_generator import generate_pdf

router = APIRouter()


async def _run_pipeline(job_id: str):
    """Execute the full tailoring pipeline in the background.

    Steps:
        1. Parse document
        2. Structure resume via AI
        3. Optimize/tailor for JD via AI
        4. Validate ATS compliance
        5. Generate PDF
    """
    jobs = get_jobs_store()
    job = jobs.get(job_id)
    if not job:
        return

    def update_job(**fields):
        job.update(fields)
        persist_jobs_store()

    try:
        # --- Step 1: Parse ---
        update_job(
            status="parsing",
            current_step=1,
            step_label="Parsing your resume...",
        )
        raw_text = parse_document(job["file_path"])
        await asyncio.sleep(0.5)  # Small delay for UI feedback

        # --- Step 2: Structure ---
        update_job(
            status="structuring",
            current_step=2,
            step_label="Analyzing resume structure...",
        )
        structured_resume = await structure_resume(raw_text)
        original_data = structured_resume.model_dump()

        # --- Step 3: Optimize ---
        update_job(
            status="optimizing",
            current_step=3,
            step_label="Tailoring content to job description...",
        )
        optimization_result = await optimize_resume(
            structured_resume,
            job["job_description"],
            job.get("additional_instructions", ""),
        )
        tailored_data = optimization_result.get("tailored_resume", original_data)
        keyword_matches = optimization_result.get("keyword_matches", [])
        match_percentage = optimization_result.get("match_percentage", 0)

        # --- Step 4: ATS Validation ---
        update_job(
            status="validating",
            current_step=4,
            step_label="Running ATS compliance checks...",
        )
        ats_report = validate_ats_compliance(tailored_data)
        await asyncio.sleep(0.3)

        # --- Step 5: Generate PDF ---
        update_job(
            status="generating",
            current_step=5,
            step_label="Generating your tailored PDF...",
        )
        pdf_path = generate_pdf(tailored_data, job_id)

        # --- Done ---
        update_job(
            status="completed",
            step_label="Done! Your tailored resume is ready.",
            result={
                "original_resume": original_data,
                "tailored_resume": tailored_data,
                "ats_report": ats_report.model_dump(),
                "keyword_matches": keyword_matches,
                "match_percentage": match_percentage,
                "pdf_path": pdf_path,
            },
        )

    except Exception as e:
        update_job(
            status="error",
            step_label="An error occurred.",
            error=str(e),
        )
        traceback.print_exc()


@router.post("/process/{job_id}")
async def start_processing(job_id: str, background_tasks: BackgroundTasks):
    """Kick off the tailoring pipeline for a given job.

    Args:
        job_id: The job identifier returned by /api/upload.

    Returns:
        JSON confirming processing has started.
    """
    jobs = get_jobs_store()
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found.")

    if job["status"] not in ("uploaded", "error"):
        raise HTTPException(status_code=400, detail=f"Job is already {job['status']}.")

    job["status"] = "pending"
    job["error"] = None
    persist_jobs_store()

    background_tasks.add_task(_run_pipeline, job_id)

    return {"job_id": job_id, "status": "processing", "message": "Pipeline started."}


@router.get("/status/{job_id}")
async def get_status(job_id: str):
    """Return the current processing status for a job.

    Args:
        job_id: The job identifier.

    Returns:
        JSON with status, step info, and any error.
    """
    jobs = get_jobs_store()
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found.")

    return {
        "job_id": job["job_id"],
        "status": job["status"],
        "current_step": job["current_step"],
        "total_steps": job["total_steps"],
        "step_label": job["step_label"],
        "error": job.get("error"),
    }


@router.get("/result/{job_id}")
async def get_result(job_id: str):
    """Return the full tailoring result for a completed job.

    Args:
        job_id: The job identifier.

    Returns:
        JSON containing original resume, tailored resume, ATS report, and keyword matches.
    """
    jobs = get_jobs_store()
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found.")

    if job["status"] != "completed":
        raise HTTPException(
            status_code=400,
            detail=f"Job is not completed. Current status: {job['status']}",
        )

    return {
        "job_id": job_id,
        **job["result"],
    }
