"""Resume structurer service — uses OpenRouter to structure raw resume text into JSON."""
 
import json
import logging
 
from models.resume import Resume
from services.openrouter_client import create_chat_completion
 
logger = logging.getLogger(__name__)
 
# System prompt enforcing zero-hallucination extraction
STRUCTURING_SYSTEM_PROMPT = """You are a precise resume data extractor. Your task is to parse raw resume text and output a **structured JSON object**.
 
SCHEMA:
{
  "name": "Full Name",
  "contact": {
    "email": "...",
    "phone": "...",
    "location": "...",
    "linkedin": "...",
    "website": "..."
  },
  "summary": "Professional summary or objective if present, otherwise null",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "location": "City, State",
      "start_date": "Start date as written",
      "end_date": "End date as written or Present",
      "bullets": ["Bullet point 1", "Bullet point 2"]
    }
  ],
  "education": [
    {
      "degree": "Degree name",
      "institution": "University/School name",
      "location": "City, State",
      "start_date": "...",
      "end_date": "...",
      "gpa": "GPA if listed",
      "details": ["Relevant coursework, honors, etc."]
    }
  ],
  "skills": ["Skill 1", "Skill 2"],
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuing organization",
      "date": "Date obtained"
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Brief description",
      "technologies": ["Tech 1", "Tech 2"],
      "bullets": ["What you did"],
      "url": "URL if listed"
    }
  ]
}
 
**CRITICAL RULES:**
1. Extract ONLY information that is EXPLICITLY stated in the resume text.
2. Do NOT infer, assume, or add ANY information that is not directly present.
3. If a field is not found in the text, set it to null or an empty list.
4. Preserve the original wording as closely as possible.
5. Output ONLY valid JSON — no markdown, no explanation, no commentary.
"""
 
 
async def structure_resume(raw_text: str) -> Resume:
    """Send raw resume text to OpenRouter and get back a structured Resume object."""
    try:
        response_text = await create_chat_completion(
            [
                {"role": "system", "content": STRUCTURING_SYSTEM_PROMPT},
                {"role": "user", "content": f"Parse the following resume text into a valid JSON object matching the schema:\n\n{raw_text}"},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
            extra_headers={
                # Some OpenRouter models expect these metadata headers.
                "HTTP-Referer": "https://resume-tailor.ai",
                "X-Title": "Resume Tailor",
            },
        )

        # Robustly strip markdown JSON fences
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
 
        data = json.loads(response_text)
 
        # Basic validation: ensure lists are lists
        list_fields = ["experience", "education", "skills", "certifications", "projects"]
        for field in list_fields:
            if field in data and not isinstance(data[field], list):
                data[field] = []
 
        return Resume(**data)
 
    except Exception as e:
        logger.error(f"Error in structure_resume: {str(e)}")
        raise ValueError(f"Failed to structure the resume content: {e}") from e
