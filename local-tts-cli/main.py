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
app = FastAPI()
pipeline = KPipeline(lang_code='a', device="cpu")
# model = load_model("mlx-community/Dia-1.6B-fp16") #type:ignore

class Text(BaseModel):
    text: str

# just implement websockets it will take a few hours
# @app.post("/tts")
# async def tts(text: Text):
#     generator = pipeline(
#         text.text, voice='af_heart', # <= change voice here
#         speed=1, 
#         split_pattern=r'\n+',
#     )
#     for i, (gs, ps, audio) in enumerate(generator):
#         sd.play(audio, 24000)
#         sd.wait
#     return {
#         "data": text.text
#         }

@app.websocket("/ws")
async def ttsws(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            text = await websocket.receive_text()
            print(text)
            if (len(text.strip()) > 1):
                generator = pipeline(
                    text, voice='af_heart', # <= change voice here
                    speed=1,
                    # split_pattern=r'\n+',
                )
                for i, (gs, ps, audio) in enumerate(generator):
                    buffer = io.BytesIO()
                    sf.write(buffer, audio, 24000, format="WAV")
                    buffer.seek(0)
                    await websocket.send_bytes(buffer.getvalue())
                    time.sleep(sf.info(buffer).duration)
                    
                    await websocket.send_text("stop_talking")
            else:
                await websocket.send_text("stop_talking")
    except WebSocketDisconnect:
        print("websocket closed")
    except Exception as e:
        print("Error: ", e)