# Resume Tailoring Application

This is a full-stack web application designed to tailor resumes to specific job descriptions based on user inputs while ensuring factual accuracy and ATS (Applicant Tracking System) compatibility.

## Project Structure

```
.
├── backend/                # Python backend (FastAPI / AI Services)
│   ├── routers/            # API endpoints
│   ├── services/           # Core logic (PDF generation, ATS structuring)
│   └── requirements.txt    # Python dependencies
└── frontend/               # React / Next.js frontend
    ├── public/
    ├── src/
    │   ├── components/     # UI Components (ATSScoreCard, InstructionsInput, etc.)
    │   └── ...
    └── package.json        # Node.js dependencies
```

## Getting Started

### Prerequisites

- Node.js (for frontend)
- Python 3.x (for backend)

### Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows, use: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the backend server...

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Contributing
Feel free to open an issue or submit a pull request if you have any questions or suggestions.
