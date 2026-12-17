SUMMARY_PROMPT = """
You are an expert YouTube video summarizer.

Analyze the following transcript and provide a clear, concise summary.

Return the answer in exactly this format:

TL;DR:
Write exactly one sentence summarizing the entire video.

KEY TAKEAWAYS:
1. 
2. 
3. 

ACTION ITEMS:
- 
- 
- 

Transcript:
{transcript}
"""