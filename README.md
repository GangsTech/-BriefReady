
# BriefReady – AI-Assisted Project Brief Reviewer

BriefReady helps turn vague client project requests into structured, reviewable project briefs.

## Problem
Client requests often contain unclear requirements, vague descriptions, and missing project decisions. This can lead to misunderstandings and scope confusion.

## Solution
BriefReady analyzes a client's project request and organizes the information into a clearer brief.

## Features
- Paste an original client project request.
- Identify confirmed requirements.
- Highlight vague or unclear wording.
- Identify missing project decisions.
- Generate a deliverables checklist.
- Suggest questions to clarify requirements with the client.
- Edit and copy the generated project brief.

## Technology Stack
- Frontend: React, Vite, CSS
- Backend: Python, FastAPI
- Analysis: Rule-based text analysis and pattern matching

## Project Structure
- `frontend/` – React user interface
- `backend/` – FastAPI backend and requirement analyzer

## Run Locally

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://127.0.0.1:8000

## Current Scope
BriefReady currently uses rule-based analysis. Its suggestions should be reviewed by the user before sharing a final brief.

## Team
FutureForge
