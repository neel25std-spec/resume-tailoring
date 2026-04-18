"""Upload router — handles resume file and job description submission."""

import json
import os
import uuid

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from config import UPLOAD_DIR, MAX_FILE_SIZE_MB, ALLOWED_EXTENSIONS

router = APIRouter()
JOBS_STORE_PATH = os.path.join(os.path.dirname(UPLOAD_DIR), "jobs.json")

# In-memory job store (would use Redis/DB in production)


def _load_jobs_store() -> dict:
    """Load previously saved jobs so status survives backend restarts."""
    if not os.path.exists(JOBS_STORE_PATH):
        return {}

    try:
        with open(JOBS_STORE_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
    except (json.JSONDecodeError, OSError):
        return {}

    return data if isinstance(data, dict) else {}


def persist_jobs_store() -> None:
    """Persist the current jobs store to disk."""
    temp_path = f"{JOBS_STORE_PATH}.tmp"
    with open(temp_path, "w", encoding="utf-8") as f:
        json.dump(_jobs, f, ensure_ascii=False, indent=2)
    os.replace(temp_path, JOBS_STORE_PATH)


_jobs: dict = _load_jobs_store()


def get_jobs_store() -> dict:
    """Return the in-memory jobs store (shared across routers)."""
    return _jobs


@router.post("/upload")
async def upload_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    additional_instructions: str = Form(""),
):
    """Accept a resume file + job description, validate, save, and return a job_id.

    Args:
        resume: The resume file (PDF or DOCX).
        job_description: The target job description text.
        additional_instructions: Optional extra tailoring instructions.

    Returns:
        JSON with job_id and status.
    """
    if not resume.filename:
        raise HTTPException(status_code=400, detail="Resume filename is missing.")

    # Validate file extension
    ext = os.path.splitext(resume.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {ext}. Only PDF and DOCX are accepted.",
        )

    # Read and validate file size
    content = await resume.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"File too large ({size_mb:.1f} MB). Maximum is {MAX_FILE_SIZE_MB} MB.",
        )

    # Generate job ID and save file
    job_id = str(uuid.uuid4())[:8]
    file_path = os.path.join(UPLOAD_DIR, f"{job_id}{ext}")

    with open(file_path, "wb") as f:
        f.write(content)

    # Store job metadata
    _jobs[job_id] = {
        "job_id": job_id,
        "file_path": file_path,
        "file_name": resume.filename,
        "job_description": job_description,
        "additional_instructions": additional_instructions,
        "status": "uploaded",
        "current_step": 0,
        "total_steps": 5,
        "step_label": "File uploaded",
        "error": None,
        "result": None,
    }
    persist_jobs_store()

    return {"job_id": job_id, "status": "uploaded", "message": "Resume uploaded successfully."}
