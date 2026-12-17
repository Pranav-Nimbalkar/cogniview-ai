import os

from dotenv import load_dotenv
from groq import Groq


load_dotenv()


client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def answer_question(transcript, question):

    prompt = f"""
You are an AI assistant that answers questions about YouTube videos.

Use ONLY the transcript provided below.

If the answer is not available in the transcript, say:

"I couldn't find the answer in the video transcript."

Transcript:
{transcript}

Question:
{question}

Answer clearly and concisely.
"""


    response = client.chat.completions.create(

        model="openai/gpt-oss-120b",

        messages=[

            {
                "role": "user",
                "content": prompt
            }

        ],

        temperature=0.2

    )


    return response.choices[0].message.content