"""Download router — serves generated PDF files."""

import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from routers.upload import get_jobs_store

router = APIRouter()


@router.get("/download/{job_id}")
async def download_pdf(job_id: str):
    """Download the generated tailored resume PDF.

    Args:
        job_id: The job identifier.

    Returns:
        The PDF file as a binary download.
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

    result = job.get("result")
    if not result or not result.get("pdf_path"):
        raise HTTPException(status_code=500, detail="PDF file path not found.")

    pdf_path = result["pdf_path"]
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=500, detail="PDF file not found on disk.")

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=f"tailored_resume_{job_id}.pdf",
        headers={"Content-Disposition": f"attachment; filename=tailored_resume_{job_id}.pdf"},
    )
