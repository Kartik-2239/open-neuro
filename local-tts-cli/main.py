from typing import List

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from kokoro import KPipeline
import io
import asyncio
import numpy as np
import wave
import sounddevice as sd
import soundfile as sf
import time
from torch import FloatTensor
from phonemizer import phonemize


app = FastAPI()
pipeline = KPipeline(lang_code='a', device="cpu")
# model = load_model("mlx-community/Dia-1.6B-fp16") #type:ignore

class Text(BaseModel):
    text: str

PHONEME_TO_VISEME = {
    # vowels
    "æ": 1, "ə": 1, "ʌ": 1,
    "aː": 2, "a": 2,
    "ɔː": 3, "ɔ": 3,
    "ɛ": 4, "e": 4,
    "ɜ": 5, "ɜː": 5, "ɝ": 5, "ɚ": 5,
    "ɪ": 6, "iː": 6, "i": 6,
    "uː": 7, "u": 7,
    "oʊ": 8, "o": 8,
    "aɪ": 1, "aʊ": 2, "eɪ": 4, "ɔɪ": 3,

    # consonants
    "p": 9,  "b": 9,  "m": 9,
    "f": 10, "v": 10,
    "θ": 11, "ð": 11,
    "t": 12, "d": 12, "n": 12, "l": 12,
    "s": 13, "z": 13,
    "ʃ": 14, "ʒ": 14, "tʃ": 14, "dʒ": 14,
    "k": 15, "g": 15, "ŋ": 15,
    "r": 16, "ɹ": 16, "j": 16,
    "h": 17, "w": 17,
}

def get_phonemes_visemes(text: str) -> str:
    phonemes = phonemize([text], strip=True)
    out = []
    return str(phonemes[0])

def append_words(words, tokens, chunk_offset_seconds):
    current_text = []
    current_start = None
    current_end = None
    last_end = chunk_offset_seconds

    for token in tokens or []:
        text = getattr(token, "text", "")
        print(text)
        if not text:
            continue

        start_ts = getattr(token, "start_ts", None)
        end_ts = getattr(token, "end_ts", None)

        if current_start is None and start_ts is not None:
            current_start = chunk_offset_seconds + float(start_ts)
        if end_ts is not None:
            current_end = chunk_offset_seconds + float(end_ts)

        current_text.append(text)

        if getattr(token, "whitespace", ""):
            word_text = "".join(current_text).strip()
            if word_text:
                start = current_start if current_start is not None else last_end
                end = current_end if current_end is not None else start
                t1 = 0
                total_time = round(start * 1000) + round(end * 1000)
                phoneme = get_phonemes_visemes(word_text.strip()).strip()
                phoneme = [c for c in phoneme if c not in (' ', 'ː', 'ᵻ', 'ᵊ')]
                for letter in phoneme:
                    words.append(
                        {
                            "text": PHONEME_TO_VISEME.get(letter, 0),
                            "startMs": t1,
                            "endMs": round(t1 + total_time/len(phoneme)),
                        }
                    )
                    t1 += total_time/len(phoneme)
                last_end = end

            current_text = []
            current_start = None
            current_end = None


@app.websocket("/ws")
async def ttsws(websocket: WebSocket):
    await websocket.accept()
    words = []
    audio_chunks = []
    offset = 0.0
    try:
        while True:
            text = await websocket.receive_text()
            print(text)
            if (len(text.strip()) > 1):
                generator = pipeline(
                    text, voice='af_heart',
                    speed=1,
                    split_pattern=r'\n+',
                )
                for i, result in enumerate(generator):
                    # print("+++++++++++++++++++++++++++++++++++++")
                    # print("gs", gs)
                    # print("+++++++++++++++++++++++++++++++++++++")
                    # print("ps", ps)
                    # print("+++++++++++++++++++++++++++++++++++++")
                    append_words(words, result.tokens, offset)
                    print("words", words)
                    buffer = io.BytesIO()
                    sf.write(buffer, result.audio, 24000, format="WAV")
                    buffer.seek(0)
                    if isinstance(result.audio, FloatTensor):
                        # phoneme_visemes = get_phonemes_visemes(buffer, audio.numpy(), 24000)
                        get_phonemes_visemes(text)
                        await websocket.send_json({
                            "audio": buffer.getvalue().hex(),
                            "phonemes":words
                        })
                        # await websocket.send_bytes(buffer.getvalue())
                        time.sleep(sf.info(buffer).duration)
                        words = []
                        
                        await websocket.send_text("stop_talking")
            else:
                await websocket.send_text("stop_talking")
    except WebSocketDisconnect:
        print("websocket closed")
    except Exception as e:
        print("Error: ", e)