"""Document parser service — extracts text from PDF and DOCX files."""

import os
from pypdf import PdfReader
from docx import Document
 
 
def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from a PDF file using pypdf.
 
    Args:
        file_path: Absolute path to the PDF file.
 
    Returns:
        Extracted text.
    """
    text = ""
    reader = PdfReader(file_path)
    for page in reader.pages:
        page_text = page.extract_text() or ""
        if page_text:
            text += page_text + "\n\n"
    return text.strip()


def extract_text_from_docx(file_path: str) -> str:
    """Extract text from a DOCX file using python-docx.

    Args:
        file_path: Absolute path to the DOCX file.

    Returns:
        Extracted text from paragraphs and tables.
    """
    doc = Document(file_path)
    parts = []

    # Extract paragraphs
    for para in doc.paragraphs:
        text = para.text.strip()
        if text:
            parts.append(text)

    # Extract tables
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)

    return "\n".join(parts)


def parse_document(file_path: str) -> str:
    """Parse a resume document (PDF or DOCX) and return extracted text.

    Args:
        file_path: Absolute path to the document.

    Returns:
        Extracted plain text.

    Raises:
        ValueError: If the file format is unsupported.
        FileNotFoundError: If the file does not exist.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext == ".docx":
        return extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}. Only PDF and DOCX are supported.")
