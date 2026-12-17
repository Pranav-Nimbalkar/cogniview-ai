import os
import json

from dotenv import load_dotenv
from groq import Groq


load_dotenv()


client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def generate_quiz(transcript):

    prompt = f"""
Create a quiz based ONLY on the YouTube transcript below.

Generate exactly 5 multiple-choice questions.

Each question must have:
- question
- 4 options
- correct_answer

Return ONLY valid JSON in this exact format:

{{
    "questions": [
        {{
            "question": "Question text",
            "options": [
                "Option A",
                "Option B",
                "Option C",
                "Option D"
            ],
            "correct_answer": "Option A"
        }}
    ]
}}

Transcript:
{transcript}
"""


    response = client.chat.completions.create(

        model="openai/gpt-oss-120b",

        messages=[

            {
                "role": "user",
                "content": prompt
            }

        ],

        temperature=0.3

    )


    content = response.choices[0].message.content


    # Remove markdown code fences if the AI adds them
    content = content.replace(
        "```json",
        ""
    ).replace(
        "```",
        ""
    ).strip()


    return json.loads(content)