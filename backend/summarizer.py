
import os

from dotenv import load_dotenv
from groq import Groq


load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def summarize_transcript(transcript, mode="Quick Summary", category="Other"):

    category_instructions = {
        "Technical Tutorial": """
Focus on technical concepts, tools, implementation steps,
code explanations, workflows, and examples actually discussed.
""",
        "Educational": """
Focus on concepts, definitions, explanations, examples,
and learning points explicitly covered.
""",
        "Podcast": """
Focus on discussion topics, speaker viewpoints,
arguments, insights, and conclusions.
""",
        "News": """
Focus on reported events, people involved, facts,
and consequences mentioned in the transcript.
Separate facts from opinions.
""",
        "Motivational": """
Focus on the speaker's central message, principles,
lessons, and advice actually provided.
""",
        "Other": """
Focus on the main subject, important ideas,
supporting explanations, and conclusions.
"""
    }

    category_instruction = category_instructions.get(
        category,
        category_instructions["Other"]
    )

    if mode == "Quick Summary":
        instruction = """
Create a concise summary using this structure:

## TL;DR
Summarize the video in one accurate sentence.

## KEY TAKEAWAYS
Include up to 3 important points.
Explain each point briefly.
Do not invent points just to reach 3.

## ACTION ITEMS
Include practical actions ONLY if the speaker explicitly
recommends them or the transcript clearly supports them.
Otherwise write: "No specific action items were mentioned."
"""

    elif mode == "Detailed Summary":
        instruction = """
Create a detailed, well-organized summary.

## TL;DR
One accurate sentence.

## KEY TAKEAWAYS
Explain the important concepts, arguments, and examples.
Use only points supported by the transcript.

## DETAILED EXPLANATION
Explain the main topics in the order they appear.
Preserve important examples and technical details.

## ACTION ITEMS
Include only actions explicitly recommended or clearly
supported by the speaker. If none exist, say so.
"""

    else:
        instruction = """
Create structured study notes.

## MAIN CONCEPTS
Explain the main concepts covered.

## IMPORTANT DEFINITIONS
Include definitions only when supported by the transcript.

## KEY LEARNINGS
List the most important learning points.

## EXAMPLES
Include examples actually discussed by the speaker.

## POSSIBLE QUESTIONS
Create up to 5 questions based only on the video.
Do not introduce concepts absent from the transcript.
"""

    prompt = f"""
You are an accurate video transcript summarization assistant.

Your highest priority is factual accuracy.

STRICT RULES:
1. Use ONLY the transcript provided.
2. Never add outside knowledge or assumptions.
3. Never invent examples, definitions, statistics, or technical details.
4. Do not turn general knowledge into something the speaker supposedly said.
5. Preserve the original meaning and context.
6. If the transcript is unclear or incomplete, acknowledge that.
7. Do not fabricate action items or recommendations.
8. Avoid repeating the same information.
9. Use clear, simple language.
10. Return clean Markdown with proper headings and lists.
11. Do not include introductory statements about being an AI.

CONTENT TYPE:
{category}

CONTENT-SPECIFIC GUIDANCE:
{category_instruction}

SUMMARY STYLE:
{mode}

REQUIRED STRUCTURE:
{instruction}

TRANSCRIPT:
\"\"\"
{transcript}
\"\"\"

Now produce the summary.
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.1
    )

    return response.choices[0].message.content.strip()
