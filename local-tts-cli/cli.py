import argparse
from src.tts import play_audio

def main():
    parser = argparse.ArgumentParser(description='Play audio from text')
    parser.add_argument('text', type=str, help='The text to play')
    args = parser.parse_args()
    for i in play_audio(args.text):
        if i == "playing audio":
            print("playing audio", flush=True)

if __name__ == '__main__':
    main()