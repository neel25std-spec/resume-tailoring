"""Keyword optimizer service — maps JD requirements to resume content and rephrases."""
 
import json
 
from models.resume import Resume
from models.job import JobDescription, KeywordMatch
from services.openrouter_client import create_chat_completion
 
OPTIMIZATION_SYSTEM_PROMPT = """You are a professional resume optimizer. Given a structured resume (JSON) and a job description, your task is to:
 
1. **Extract Keywords**: Identify the most important keywords, skills, and phrases from the job description.
2. **Rephrase Bullet Points**: Rewrite experience and project bullet points to naturally incorporate relevant JD keywords — but ONLY using facts already present in the resume. DO NOT add new skills, experiences, technologies, or achievements that are not in the original resume.
3. **Reorder Sections**: Place the most relevant experience and skills near the top.
4. **Optimize Summary**: If a summary exists, tailor it to the job. If none exists, create a brief one using ONLY existing resume information.
5. **Skill Reordering**: Place skills that match the JD first.
 
**CRITICAL ZERO-HALLUCINATION RULES:**
- You may REPHRASE bullet points to use JD terminology, but the underlying fact must exist in the original.
- You may REORDER sections and bullets by relevance.
- You may NOT ADD new skills, tools, technologies, job titles, companies, metrics, or achievements.
- You may NOT CHANGE dates, company names, job titles, degrees, or institutions.
- If the user provides additional instructions, incorporate them but still follow the no-hallucination rules.
 
Return a JSON object with:
{
  "tailored_resume": { ... same Resume schema ... },
  "keyword_matches": [
    {"keyword": "Python", "found": true, "matched_text": "Python development"},
    {"keyword": "Kubernetes", "found": false, "matched_text": null}
  ],
  "match_percentage": 75.5
}
 
Output ONLY valid JSON — no markdown, no explanation. The response must be a valid JSON object.
"""
 
 
async def extract_jd_keywords(jd_text: str) -> JobDescription:
    """Parse a job description into structured data with keywords.
 
    Args:
        jd_text: Raw job description text.
 
    Returns:
        A JobDescription model with extracted keywords and requirements.
    """
    prompt = """Extract structured data from this job description. Return JSON:
{
  "title": "Job Title",
  "company": "Company Name",
  "location": "Location",
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill1"],
  "responsibilities": ["resp1"],
  "qualifications": ["qual1"],
  "keywords": ["keyword1", "keyword2"]
}
 
Job Description:
""" + jd_text

    response_text = await create_chat_completion(
        [
            {"role": "user", "content": prompt},
        ],
        temperature=0.1,
        response_format={"type": "json_object"},
    )

    if response_text.startswith("```"):
        lines = response_text.split("\n")
        if lines[0].startswith("```"):
            response_text = "\n".join(lines[1:-1])
 
    data = json.loads(response_text)
    data["raw_text"] = jd_text
    return JobDescription(**data)
 
 
async def optimize_resume(
    resume: Resume,
    jd_text: str,
    additional_instructions: str = "",
) -> dict:
    """Optimize a structured resume to align with a job description.
 
    Args:
        resume: The structured resume data.
        jd_text: Raw job description text.
        additional_instructions: Extra user instructions for tailoring.
 
    Returns:
        Dictionary containing tailored_resume, keyword_matches, and match_percentage.
    """
    resume_json = resume.model_dump_json(indent=2)
 
    user_prompt = f"""Here is the structured resume:
{resume_json}
 
Here is the target job description:
{jd_text}
"""
    if additional_instructions.strip():
        user_prompt += f"\nAdditional instructions from the user:\n{additional_instructions}\n"
 
    user_prompt += "\nOptimize the resume for this job description following the rules strictly. Return only JSON."
 
    response_text = await create_chat_completion(
        [
            {"role": "system", "content": OPTIMIZATION_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.2,
        response_format={"type": "json_object"},
    )

    if response_text.startswith("```"):
        lines = response_text.split("\n")
        if lines[0].startswith("```"):
            response_text = "\n".join(lines[1:-1])
 
    try:
        result = json.loads(response_text)
    except json.JSONDecodeError as e:
        raise ValueError(f"Failed to parse optimizer response: {e}")

    tailored_resume = Resume(
        **result.get("tailored_resume", resume.model_dump())
    ).model_dump()

    keyword_matches = [
        KeywordMatch(**match).model_dump()
        for match in result.get("keyword_matches", [])
    ]

    try:
        match_percentage = float(result.get("match_percentage", 0))
    except (TypeError, ValueError):
        match_percentage = 0.0

    return {
        "tailored_resume": tailored_resume,
        "keyword_matches": keyword_matches,
        "match_percentage": match_percentage,
    }
