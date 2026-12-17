
import yt_dlp
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from transcript import fetch_transcript, extract_video_id
from summarizer import summarize_transcript
from content_classifier import classify_content
from qa import answer_question
from quiz import generate_quiz

app = FastAPI(title="Cogniview AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

video_sessions = {}


class AnalyzeRequest(BaseModel):
    url: str
    mode: str = "Quick Summary"


class AskRequest(BaseModel):
    video_id: str
    question: str


class QuizRequest(BaseModel):
    video_id: str


@app.get("/")
def home():
    return {"message": "Cogniview AI API is running"}


@app.post("/api/analyze")
def analyze_video(request: AnalyzeRequest):
    try:
        video_id = extract_video_id(request.url)

        transcript = fetch_transcript(request.url)

        if not transcript.strip():
            raise ValueError("No transcript found for this video.")

        category = classify_content(transcript)

        summary = summarize_transcript(
            transcript,
            mode=request.mode,
            category=category
        )

        title = "YouTube Video"

        try:
            options = {
                "quiet": True,
                "no_warnings": True,
                "skip_download": True,
            }

            with yt_dlp.YoutubeDL(options) as ydl:
                info = ydl.extract_info(request.url, download=False)
                title = info.get("title") or title

        except Exception:
            pass

        video_sessions[video_id] = {
            "transcript": transcript,
            "title": title,
            "category": category,
            "summary": summary,
            "mode": request.mode,
        }

        return {
            "video_id": video_id,
            "title": title,
            "category": category,
            "mode": request.mode,
            "summary": summary,
        }

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/ask")
def ask_question(request: AskRequest):
    session = video_sessions.get(request.video_id)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Analyze this video again before asking questions."
        )

    try:
        answer = answer_question(
            session["transcript"],
            request.question
        )

        return {"answer": answer}

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.post("/api/quiz")
def create_quiz(request: QuizRequest):
    session = video_sessions.get(request.video_id)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Analyze this video again before generating a quiz."
        )

    try:
        quiz = generate_quiz(session["transcript"])
        return quiz

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
