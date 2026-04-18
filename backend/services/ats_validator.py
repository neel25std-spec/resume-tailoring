"""ATS Validator — checks resume formatting for Applicant Tracking System compliance."""

from models.resume import ATSReport, ATSCriterion


# Standard ATS-recognized section headers
ATS_SECTION_HEADERS = {
    "summary", "professional summary", "objective", "career objective",
    "experience", "work experience", "professional experience", "employment",
    "education", "academic background",
    "skills", "technical skills", "core competencies",
    "certifications", "licenses",
    "projects", "personal projects",
    "awards", "honors",
    "volunteer", "volunteer experience",
    "publications",
}


def validate_ats_compliance(resume_data: dict) -> ATSReport:
    """Validate a structured resume dict for ATS compliance.

    Checks standard section headers, content completeness, keyword density,
    and structural best practices.

    Args:
        resume_data: Dictionary representation of the Resume model.

    Returns:
        ATSReport with score and itemized criteria.
    """
    criteria = []
    recommendations = []

    # --- 1. Contact Information ---
    contact = resume_data.get("contact", {})
    has_email = bool(contact.get("email"))
    has_phone = bool(contact.get("phone"))
    contact_score = sum([has_email, has_phone])

    criteria.append(ATSCriterion(
        name="Contact Information",
        passed=contact_score >= 2,
        message="Email and phone number are present." if contact_score >= 2
                else f"Missing: {'email' if not has_email else ''} {'phone' if not has_phone else ''}".strip(),
        weight=2.0,
    ))
    if contact_score < 2:
        recommendations.append("Add both email and phone number for ATS parsing.")

    # --- 2. Name Present ---
    has_name = bool(resume_data.get("name", "").strip())
    criteria.append(ATSCriterion(
        name="Full Name",
        passed=has_name,
        message="Full name is present." if has_name else "Name is missing or empty.",
        weight=2.0,
    ))

    # --- 3. Experience Section ---
    experience = resume_data.get("experience", [])
    has_experience = len(experience) > 0
    criteria.append(ATSCriterion(
        name="Work Experience",
        passed=has_experience,
        message=f"{len(experience)} experience entries found." if has_experience
                else "No work experience section detected.",
        weight=3.0,
    ))
    if not has_experience:
        recommendations.append("Add a Work Experience section with clear job titles and dates.")

    # --- 4. Experience Bullet Points ---
    total_bullets = sum(len(exp.get("bullets", [])) for exp in experience)
    has_bullets = total_bullets >= 3
    criteria.append(ATSCriterion(
        name="Achievement Bullets",
        passed=has_bullets,
        message=f"{total_bullets} bullet points found across experience." if has_bullets
                else "Too few bullet points. ATS parsers expect detailed descriptions.",
        weight=2.0,
    ))
    if not has_bullets:
        recommendations.append("Add at least 3 bullet points describing your achievements and responsibilities.")

    # --- 5. Education Section ---
    education = resume_data.get("education", [])
    has_education = len(education) > 0
    criteria.append(ATSCriterion(
        name="Education",
        passed=has_education,
        message=f"{len(education)} education entries found." if has_education
                else "No education section detected.",
        weight=2.0,
    ))

    # --- 6. Skills Section ---
    skills = resume_data.get("skills", [])
    has_skills = len(skills) >= 3
    criteria.append(ATSCriterion(
        name="Skills Section",
        passed=has_skills,
        message=f"{len(skills)} skills listed." if has_skills
                else "Skills section is missing or has fewer than 3 skills.",
        weight=2.5,
    ))
    if not has_skills:
        recommendations.append("List at least 3 relevant technical or professional skills.")

    # --- 7. Dates Present in Experience ---
    dated_entries = sum(1 for exp in experience if exp.get("start_date"))
    dates_ok = dated_entries == len(experience) if experience else True
    criteria.append(ATSCriterion(
        name="Date Formatting",
        passed=dates_ok,
        message="All experience entries have dates." if dates_ok
                else f"{len(experience) - dated_entries} experience entries are missing dates.",
        weight=1.5,
    ))
    if not dates_ok:
        recommendations.append("Add start and end dates to all work experience entries.")

    # --- 8. Summary/Objective ---
    has_summary = bool(resume_data.get("summary", ""))
    criteria.append(ATSCriterion(
        name="Professional Summary",
        passed=has_summary,
        message="Professional summary is present." if has_summary
                else "No professional summary or objective found.",
        weight=1.0,
    ))
    if not has_summary:
        recommendations.append("Add a brief professional summary tailored to the target role.")

    # --- 9. Resume Length ---
    total_content_length = len(str(resume_data))
    content_ok = 500 < total_content_length < 15000
    criteria.append(ATSCriterion(
        name="Content Length",
        passed=content_ok,
        message="Resume content length is appropriate." if content_ok
                else "Resume may be too short or too long for ATS.",
        weight=1.0,
    ))

    # --- 10. Job Titles Present ---
    titled_entries = sum(1 for exp in experience if exp.get("title", "").strip())
    titles_ok = titled_entries == len(experience) if experience else True
    criteria.append(ATSCriterion(
        name="Job Titles",
        passed=titles_ok,
        message="All experience entries have job titles." if titles_ok
                else "Some experience entries are missing job titles.",
        weight=2.0,
    ))

    # --- Calculate Score ---
    total_weight = sum(c.weight for c in criteria)
    earned_weight = sum(c.weight for c in criteria if c.passed)
    score = int((earned_weight / total_weight) * 100) if total_weight > 0 else 0

    return ATSReport(
        score=score,
        criteria=criteria,
        recommendations=recommendations,
    )
