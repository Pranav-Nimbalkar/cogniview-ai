
import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def classify_content(transcript):
    prompt = f"""
Classify the following YouTube transcript into exactly ONE category.

Allowed categories:
- Educational
- Podcast
- News
- Technical Tutorial
- Motivational
- Other

Return ONLY the category name.

Transcript:
{transcript}
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )

    return response.choices[0].message.content.strip()
