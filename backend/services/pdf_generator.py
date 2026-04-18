"""PDF Generator — renders tailored resume data into an ATS-friendly yet premium PDF."""

import os
from fpdf import FPDF
from config import OUTPUT_DIR

# --- Font Paths (Windows) ---
FONT_REGISTRY = {
    "regular": r"C:\Windows\Fonts\arial.ttf",
    "bold": r"C:\Windows\Fonts\arialbd.ttf",
    "italic": r"C:\Windows\Fonts\ariali.ttf",
    "bold_italic": r"C:\Windows\Fonts\arialbi.ttf",
}

class ResumePDF(FPDF):
    """Custom FPDF subclass for ATS-friendly and premium resume rendering."""

    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=20)
        self.set_margins(18, 15, 18)
        
        # Load fonts if they exist, otherwise fallback to Helvetica (built-in)
        self.font_family_name = "ArialCustom"
        try:
            self.add_font(self.font_family_name, "", FONT_REGISTRY["regular"])
            self.add_font(self.font_family_name, "B", FONT_REGISTRY["bold"])
            self.add_font(self.font_family_name, "I", FONT_REGISTRY["italic"])
            self.add_font(self.font_family_name, "BI", FONT_REGISTRY["bold_italic"])
            self.use_custom_font = True
        except Exception as e:
            print(f"Warning: Could not load custom fonts: {e}. Falling back to Helvetica.")
            self.font_family_name = "Helvetica"
            self.use_custom_font = False

    def header(self):
        pass

    def footer(self):
        pass

    def section_title(self, title: str):
        """Render a section header with a bold look and a divider."""
        self.ln(5)
        self.set_font(self.font_family_name, "B", 11)
        # Deep professional blue for headers
        self.set_text_color(30, 64, 175) 
        self.cell(0, 7, title.upper(), ln=True)
        
        # Subtle horizontal line
        self.set_draw_color(220, 220, 220)
        self.set_line_width(0.3)
        self.line(self.get_x(), self.get_y(), self.get_x() + 174, self.get_y())
        self.ln(3)

    def entry_header(self, left: str, right: str = ""):
        """Render an entry header (e.g. Job Title | Dates)."""
        self.set_font(self.font_family_name, "B", 10)
        self.set_text_color(31, 41, 55) # Gray-800
        
        if right:
            self.cell(130, 5, left, ln=False)
            self.set_font(self.font_family_name, "B", 9)
            self.set_text_color(75, 85, 99) # Gray-600
            self.cell(0, 5, right, ln=True, align="R")
        else:
            self.cell(0, 5, left, ln=True)

    def sub_header(self, text: str):
        """Render a sub-header (e.g. company name or location)."""
        self.set_font(self.font_family_name, "I", 9.5)
        self.set_text_color(55, 65, 81) # Gray-700
        self.cell(0, 5, text, ln=True)

    def bullet_point(self, text: str):
        """Render a bullet point with proper indentation and spacing."""
        self.set_font(self.font_family_name, "", 9)
        self.set_text_color(55, 65, 81) # Gray-700
        
        # Bullet settings
        bullet_char = "•" if self.use_custom_font else "-"
        bullet_indent = 5
        text_indent = 10
        
        start_x = self.get_x()
        self.set_x(start_x + bullet_indent)
        self.cell(4, 5, bullet_char, ln=False)
        self.set_x(start_x + text_indent)
        self.multi_cell(0, 5, text)
        self.ln(0.5)

    def body_text(self, text: str):
        """Render standard body text."""
        self.set_font(self.font_family_name, "", 9)
        self.set_text_color(55, 65, 81) # Gray-700
        self.multi_cell(0, 5, text)
        self.ln(1)


def generate_pdf(resume_data: dict, job_id: str) -> str:
    """Generate an ATS-friendly, premium PDF resume from structured data.

    Args:
        resume_data: Dictionary conforming to the Resume schema.
        job_id: Unique job identifier for file naming.

    Returns:
        Absolute path to the generated PDF file.
    """
    pdf = ResumePDF()
    pdf.add_page()

    # --- Name (Centralized, Professional) ---
    name = resume_data.get("name", "")
    if name:
        pdf.ln(3)
        pdf.set_font(pdf.font_family_name, "B", 22)
        pdf.set_text_color(17, 24, 39) # Gray-900
        pdf.cell(0, 12, name, ln=True, align="C")

    # --- Contact Info (Compact, Pipe-separated) ---
    contact = resume_data.get("contact", {})
    contact_parts = []
    if contact.get("email"):
        contact_parts.append(contact["email"])
    if contact.get("phone"):
        contact_parts.append(contact["phone"])
    if contact.get("location"):
        contact_parts.append(contact["location"])
    
    # Links
    links = []
    if contact.get("linkedin"):
        # Strip https:// if present for cleaner look
        li = contact["linkedin"].replace("https://", "").replace("www.", "")
        links.append(f"linkedin.com/in/{li.split('/')[-1]}")
    if contact.get("website"):
        links.append(contact["website"].replace("https://", "").replace("www.", ""))

    if contact_parts:
        pdf.set_font(pdf.font_family_name, "", 9.5)
        pdf.set_text_color(75, 85, 99) # Gray-600
        pdf.cell(0, 5, " | ".join(contact_parts), ln=True, align="C")
    
    if links:
        pdf.set_font(pdf.font_family_name, "", 9)
        pdf.set_text_color(107, 114, 128) # Gray-500
        pdf.cell(0, 5, " | ".join(links), ln=True, align="C")
    
    pdf.ln(5)

    # --- Summary ---
    summary = resume_data.get("summary")
    if summary:
        pdf.section_title("Summary")
        pdf.body_text(summary)

    # --- Experience ---
    experience = resume_data.get("experience", [])
    if experience:
        pdf.section_title("Experience")
        for exp in experience:
            dates = ""
            if exp.get("start_date"):
                dates = exp["start_date"]
                if exp.get("end_date"):
                    dates += f" — {exp['end_date']}" # Use em-dash
            
            pdf.entry_header(exp.get("title", ""), dates)
            
            company_line = exp.get("company", "")
            if exp.get("location"):
                company_line += f" | {exp['location']}"
            
            if company_line:
                pdf.sub_header(company_line)
            
            pdf.ln(1)
            for bullet in exp.get("bullets", []):
                pdf.bullet_point(bullet)
            pdf.ln(1)

    # --- Education ---
    education = resume_data.get("education", [])
    if education:
        pdf.section_title("Education")
        for edu in education:
            dates = ""
            if edu.get("start_date"):
                dates = edu["start_date"]
                if edu.get("end_date"):
                    dates += f" — {edu['end_date']}"
            
            pdf.entry_header(edu.get("degree", ""), dates)
            
            inst_line = edu.get("institution", "")
            if edu.get("location"):
                inst_line += f" | {edu['location']}"
            if edu.get("gpa"):
                inst_line += f" | GPA: {edu['gpa']}"
            
            if inst_line:
                pdf.sub_header(inst_line)
            
            for detail in edu.get("details", []):
                pdf.bullet_point(detail)
            pdf.ln(1)

    # --- Skills ---
    skills = resume_data.get("skills", [])
    if skills:
        pdf.section_title("Skills")
        if isinstance(skills, list):
            skills_text = ", ".join(skills)
        else:
            skills_text = str(skills)
        pdf.body_text(skills_text)

    # --- Projects ---
    projects = resume_data.get("projects", [])
    if projects:
        pdf.section_title("Projects")
        for proj in projects:
            title = proj.get("name", "")
            pdf.entry_header(title, proj.get("url", ""))
            
            if proj.get("technologies"):
                pdf.set_font(pdf.font_family_name, "I", 8.5)
                pdf.set_text_color(107, 114, 128)
                pdf.cell(0, 4, f"Tech Stack: {', '.join(proj['technologies'])}", ln=True)
            
            if proj.get("description"):
                pdf.body_text(proj["description"])
            
            for bullet in proj.get("bullets", []):
                pdf.bullet_point(bullet)
            pdf.ln(1)

    # --- Certifications ---
    certifications = resume_data.get("certifications", [])
    if certifications:
        pdf.section_title("Certifications")
        for cert in certifications:
            if isinstance(cert, dict):
                cert_text = cert.get("name", "")
                if cert.get("issuer"):
                    cert_text += f" ({cert['issuer']})"
                if cert.get("date"):
                    cert_text += f", {cert['date']}"
            else:
                cert_text = str(cert)
            pdf.body_text(cert_text)

    # --- Save ---
    output_path = os.path.join(OUTPUT_DIR, f"{job_id}_tailored.pdf")
    pdf.output(output_path)
    return output_path
