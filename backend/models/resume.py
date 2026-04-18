"""Pydantic models for resume data structures."""

from __future__ import annotations
from typing import List, Optional
from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    """Contact details extracted from the resume."""
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    website: Optional[str] = None


class Experience(BaseModel):
    """A single work experience entry."""
    title: str
    company: str
    location: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    bullets: List[str] = Field(default_factory=list)


class Education(BaseModel):
    """A single education entry."""
    degree: str
    institution: str
    location: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    gpa: Optional[str] = None
    details: List[str] = Field(default_factory=list)


class Project(BaseModel):
    """A single project entry."""
    name: str
    description: Optional[str] = None
    technologies: List[str] = Field(default_factory=list)
    bullets: List[str] = Field(default_factory=list)
    url: Optional[str] = None


class Certification(BaseModel):
    """A single certification entry."""
    name: str
    issuer: Optional[str] = None
    date: Optional[str] = None


class Resume(BaseModel):
    """Full structured resume representation."""
    name: str = ""
    contact: ContactInfo = Field(default_factory=ContactInfo)
    summary: Optional[str] = None
    experience: List[Experience] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    certifications: List[Certification] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)


class ATSCriterion(BaseModel):
    """Individual ATS compliance check result."""
    name: str
    passed: bool
    message: str
    weight: float = 1.0


class ATSReport(BaseModel):
    """Full ATS compliance report."""
    score: int = Field(ge=0, le=100)
    criteria: List[ATSCriterion] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
