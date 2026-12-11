
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analyzer import analyze_request

app = FastAPI(
    title="BriefReady API",
    description="Intelligent project brief review system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://brief-ready-chi.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProjectRequest(BaseModel):
    request: str = Field(min_length=10, max_length=10000)


@app.get("/")
def home():
    return {
        "message": "Welcome to BriefReady API",
        "status": "running"
    }


@app.post("/analyse")
def analyse_project(data: ProjectRequest):
    try:
        return analyze_request(data.request)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to analyse this request."
        )
