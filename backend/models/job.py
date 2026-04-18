"""Pydantic models for job description data structures."""

from __future__ import annotations
from typing import List, Optional
from pydantic import BaseModel, Field


class JobDescription(BaseModel):
    """Parsed and structured job description."""
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    raw_text: str = ""
    required_skills: List[str] = Field(default_factory=list)
    preferred_skills: List[str] = Field(default_factory=list)
    responsibilities: List[str] = Field(default_factory=list)
    qualifications: List[str] = Field(default_factory=list)
    keywords: List[str] = Field(default_factory=list)


class KeywordMatch(BaseModel):
    """Mapping of JD keywords to resume matches."""
    keyword: str
    found: bool
    matched_text: Optional[str] = None


class ProcessingStatus(BaseModel):
    """Status of a resume tailoring job."""
    job_id: str
    status: str = "pending"  # pending | parsing | structuring | optimizing | formatting | generating | completed | error
    current_step: int = 0
    total_steps: int = 5
    step_label: str = "Waiting..."
    error: Optional[str] = None


class TailoringResult(BaseModel):
    """Final result of the tailoring process."""
    job_id: str
    original_resume: Optional[dict] = None
    tailored_resume: Optional[dict] = None
    ats_report: Optional[dict] = None
    keyword_matches: List[KeywordMatch] = Field(default_factory=list)
    match_percentage: float = 0.0
