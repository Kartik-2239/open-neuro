import argparse
from kokoro import KPipeline
import sounddevice as sd
from time import time
from typing import Generator

def play_audio(text: str) -> Generator[str, None, None]:
    pipeline = KPipeline(lang_code='a', device="cpu")
    start_time = time()
    generator = pipeline(
        text, voice='af_heart', # <= change voice here
        speed=1.25, 
        split_pattern=r'\n+',
    )
    yield "playing audio"

    for i, (gs, ps, audio) in enumerate(generator):
        # sf.write(f'/Users/kartikkannan/Desktop/open-neuro/local-tts-cli/{i}.wav', audio, 24000)
        # yield "success"
        sd.play(audio, 24000)
        sd.wait()
    end_time = time()
    print(f"Time taken: {end_time - start_time} seconds")
    # return "success"