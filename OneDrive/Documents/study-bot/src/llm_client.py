import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def get_chat_reply(messages: list[dict], model: str = "gemini-3.5-flash-lite") -> str:
    """
    Converts standard chat messages into Gemini format and returns the reply text.
    """
    system_instruction = messages[0]["content"] if messages[0]["role"] == "system" else None

    # Convert our [{"role": "user"/"assistant", "content": ...}] list into Gemini Content objects
    contents = []
    for msg in messages:
        if msg["role"] == "system":
            continue
        role = "model" if msg["role"] == "assistant" else "user"
        contents.append(
            types.Content(role=role, parts=[types.Part.from_text(text=msg["content"])])
        )

    response = client.models.generate_content(
        model=model,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.3,
        ),
    )
    return response.text