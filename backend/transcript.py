
import re
import html

from youtube_transcript_api import YouTubeTranscriptApi


def extract_video_id(youtube_url):
    patterns = [
        r"(?:v=|youtu\.be/|youtube\.com/shorts/|youtube\.com/embed/)([^&?/]+)"
    ]

    for pattern in patterns:
        match = re.search(pattern, youtube_url)

        if match:
            return match.group(1)

    raise ValueError("Invalid YouTube URL.")


def clean_transcript(text):
    text = html.unescape(text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\s+([.,!?;:])", r"\1", text)
    text = re.sub(r"([.!?])(?=[A-Z])", r"\1 ", text)
    text = re.sub(r"([!?.,])\1{1,}", r"\1", text)

    return text.strip()


def fetch_transcript(youtube_url):
    video_id = extract_video_id(youtube_url)
    api = YouTubeTranscriptApi()

    try:
        transcript_list = api.list(video_id)
    except Exception as exc:
        raise ValueError(
            "Could not retrieve captions for this video. "
            "Check that captions are available."
        ) from exc

    transcript = None

    # Prefer human-created English captions.
    try:
        transcript = transcript_list.find_manually_created_transcript(
            ["en", "en-US", "en-GB"]
        )
    except Exception:
        pass

    # Fall back to auto-generated English captions.
    if transcript is None:
        try:
            transcript = transcript_list.find_generated_transcript(
                ["en", "en-US", "en-GB"]
            )
        except Exception:
            pass

    # Fall back to another available language.
    if transcript is None:
        try:
            transcript = next(iter(transcript_list))
        except StopIteration:
            raise ValueError("No captions are available for this video.")

        # Translate to English when the caption track supports it.
        if transcript.language_code not in ["en", "en-US", "en-GB"]:
            if transcript.is_translatable:
                try:
                    transcript = transcript.translate("en")
                except Exception:
                    pass

    fetched = transcript.fetch()

    text = " ".join(
        snippet.text.strip()
        for snippet in fetched
        if snippet.text.strip()
    )

    text = clean_transcript(text)

    if not text:
        raise ValueError("No usable transcript was found for this video.")

    return text
