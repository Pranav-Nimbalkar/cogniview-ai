# Cogniview AI
### Transform Videos into Knowledge.

Cogniview AI is an AI-powered video learning platform that transforms YouTube videos into structured, easy-to-understand learning resources. Instead of watching an entire video repeatedly or manually creating notes, users can generate summaries, ask contextual questions, and practice their understanding through AI-generated quizzes.

The platform combines a React-based frontend with a FastAPI backend and Groq-powered language models to make video-based learning more efficient, interactive, and accessible.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Example Use Case](#example-use-case)
- [Future Enhancements](#future-enhancements)
- [Security](#security)
- [Author](#author)

---

## Overview

Online video platforms contain a huge amount of educational content, but extracting useful information from lengthy videos can be time-consuming.

Cogniview AI addresses this problem by allowing users to provide a YouTube video link and interact with its content through multiple AI-powered learning features.

The application processes the video's transcript and uses AI to convert the extracted information into useful learning material.

Whether someone is learning programming, artificial intelligence, mathematics, or other subjects, Cogniview AI helps turn passive video consumption into active learning.

## Key Features

### 1. AI-Powered Video Summarization

Convert lengthy YouTube videos into structured summaries.

- **Quick Summary:** Get the main concepts and important points in a concise format.
- **Detailed Summary:** Understand the video's topics and explanations in greater detail.
- **Study Notes:** Generate organized notes for revision and learning.

### 2. Context-Aware AI Assistant

Interact with the video content through a question-answering interface.

- Ask questions related to the selected video.
- Receive contextual answers based on the available video transcript.
- Clarify difficult concepts.
- Use the assistant to understand important topics without manually searching through the entire video.

### 3. AI-Generated Quiz & Practice

Test your understanding of the video through automatically generated quizzes.

- Generate questions from video content.
- Practice concepts covered in the selected video.
- Evaluate your understanding through interactive quiz-based learning.

---

## How It Works

Cogniview AI follows a simple processing workflow:

1. **Video Input:** The user provides a YouTube video URL.
2. **Transcript Extraction:** The backend retrieves the video's available transcript using its transcript-processing functionality.
3. **Content Processing:** The extracted content is prepared for AI processing.
4. **AI Generation:** The backend communicates with the Groq API to generate summaries, contextual answers, and quizzes.
5. **Results Display:** The generated learning material is returned to the React frontend and displayed to the user.

### Application Workflow


        YouTube Video URL
                |
                v
       React Frontend
                |
                v
        FastAPI Backend
                |
                v
      Transcript Extraction
                |
                v
       Content Processing
                |
                v
           Groq API
                |
        +-------+-------+
        |       |       |
        v       v       v
     Summary   Ask AI  Quiz
        |       |       |
        +-------+-------+
                |
                v
        React Frontend
                |
                v
         Learning Output


---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Programming Language | JavaScript |
| Backend | Python, FastAPI |
| AI Integration | Groq API |
| Transcript Processing | YouTube Transcript API, yt-dlp |
| API Communication | HTTP / REST |
| Development Tools | VS Code, Git, GitHub |

---

## Project Architecture

Cogniview AI follows a frontend-backend architecture.

### Frontend

The frontend is developed using React and Vite. It provides the user interface for submitting video links, accessing AI-powered features, and viewing generated learning content.

### Backend

The backend is developed using FastAPI and handles application logic, transcript processing, and communication with the AI service.

### AI Integration

Groq API is integrated into the backend to generate natural-language responses and learning resources from video content.

### Transcript Processing

The application uses YouTube transcript-processing libraries to retrieve available video content for subsequent AI analysis.

---

## Project Structure

```text
cogniview-ai/
│
├── backend/
│   ├── main.py
│   ├── transcript.py
│   ├── summarizer.py
│   ├── content_classifier.py
│   ├── qa.py
│   ├── quiz.py
│   ├── prompts.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

Follow these steps to run Cogniview AI locally.

### Prerequisites

Install the following:

- Python 3.10 or later
- Node.js and npm
- Git
- A Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/cogniview-ai.git

cd cogniview-ai
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python3 -m venv venv
```

Activate the environment.

**macOS / Linux:**

```bash
source venv/bin/activate
```

**Windows:**

```bash
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd cogniview-ai/frontend
```

Install the dependencies:

```bash
npm install
```

---

## Environment Variables

The backend requires a Groq API key.

Create a `.env` file inside the `backend/` directory:

```env
GROQ_API_KEY=your_groq_api_key
```

Get an API key from:

https://console.groq.com/

Replace `your_groq_api_key` with your actual API key.

**Important:** Never upload your `.env` file or expose API credentials in a public repository.

---

## Running the Application

Both the backend and frontend must be running.

### Start the Backend

From the `backend/` directory:

```bash
source venv/bin/activate
```

Then:

```bash
python -m uvicorn main:app --port 8000
```

Backend URL:

http://127.0.0.1:8000

FastAPI documentation:

http://127.0.0.1:8000/docs

### Start the Frontend

Open another terminal:

```bash
cd frontend
```

Start the Vite development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

Open the frontend URL in your browser to use Cogniview AI.

---

## Example Use Case

Consider a student learning neural networks through a YouTube educational video.

Instead of manually creating notes or repeatedly watching the video, the student can:

1. Paste the YouTube video link into Cogniview AI.
2. Generate a quick summary to understand the main concepts.
3. Generate detailed study notes for revision.
4. Ask AI questions about concepts such as neurons, weights, biases, and activation functions.
5. Generate a quiz to test their understanding.

This makes the learning process more interactive and structured.

---

## Future Enhancements

Potential improvements for future versions include:

- Support for additional video platforms.
- Timestamp-based summaries and topic navigation.
- Personalized learning paths.
- User authentication and saved learning history.
- Exportable notes in PDF format.
- Multilingual video summarization.
- Improved quiz customization and performance tracking.
- Deployment as a publicly accessible web application.

---

## Security

- API credentials are stored in environment variables.
- The `.env` file is excluded from version control.
- The Groq API key is handled by the backend rather than exposed in frontend code.

---

## Author

**Pranav Nimbalkar**

AI & Machine Learning Student

GitHub: https://github.com/YOUR_USERNAME

---

## License

This project is currently available for educational and portfolio purposes. Add a license file if you intend to distribute it under specific reuse terms.
