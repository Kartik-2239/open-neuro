# open-neuro

A much much worse version of neurosama, uses ai sdk and kokoro a local tts model.

Video: https://x.com/notKartikk/status/2046952535832039618/video/1

## OpenRouter

```bash
cp .env.example .env
```

```env
OPENROUTER_API_KEY=sk-or-v1-...
```

## Model

`src/ai/index.ts`

```ts
model: openrouter("x-ai/grok-4.1-fast")
```

## App

```bash
bun install
bun run index.ts
```

## Python TTS

```bash
cd local-tts-cli
curl -LsSf https://astral.sh/uv/install.sh | sh
uv sync
uv run uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

```bash
cd local-tts-cli
uv run python cli.py "hello"
```