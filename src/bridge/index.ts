import { exec, spawn } from "child_process";
import { expressionController } from "../vtube-studio/expressionController";
import { resolve } from "bun";
import Ai from "../ai";
import { createAudioStreamFromText } from "../tts";
import { Emotion, initializeConnection, reset, setEmotion, startTalking, stopTalking } from "../vtube-studio";
import OpenAI from "openai";
import { apiClient, connect } from "../vtube-studio/connection";
import { EMOTION_TO_EXPRESSION } from "../vtube-studio/emotionMap";
import { getVolume } from "./utils";
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class Bridge {
    private ai: Ai;
    constructor() {
        this.ai = new Ai();
    }

    async run(prompt: string) {
        if (!apiClient.isConnected){
            await connect();
        }
        return new Promise<void>(async(resolve) => {
            let isGenerationDone = false;
            let buffer = "";
            const sentences: string[] = [];
            let sentIndex = 0; 
            let recvIndex = 0;

            const websocket = new WebSocket("ws://localhost:8000/ws")

            websocket.onopen = () => console.log("websocket connected")
            websocket.onclose = () => console.log("websocket closed")

            websocket.binaryType = "arraybuffer";
            websocket.onmessage = async (event) => {
                if (event.data === "stop_talking") {
                    // await expressionController.stopTalking();
                    await expressionController.setMouthVolume(0);
                    await expressionController.setEmotion(Emotion.NEUTRAL);
                    recvIndex++;
                    if (sentIndex < sentences.length) {
                        websocket.send(sentences[sentIndex++] ?? "");
                    }else if (isGenerationDone){// && sentIndex === sentences.length){
                        await expressionController.setMouthVolume(0);
                        websocket.close()
                        resolve()
                    }
                } else {
                    const { audio, phonemes } = JSON.parse(event.data);
                    // console.log(phonemes)
                    const bytes = new Uint8Array(audio.match(/.{1,2}/g).map((b: string) => parseInt(b, 16)));

                    const currentSentence = sentences[sentIndex - 1];
                    const emotionMatch = currentSentence?.match(/\[(.*?)\]/);
                    if (emotionMatch && emotionMatch[1]) {
                        const emotionStr = emotionMatch[1].toUpperCase();
                        const emotionKey = emotionStr as keyof typeof Emotion;
                        if (Emotion[emotionKey]) {
                            await expressionController.setEmotion(Emotion[emotionKey]);
                        } else {
                            await expressionController.setEmotion(Emotion.NEUTRAL);
                        }
                    }
                    
                    const wavData = Buffer.from(bytes);
                    const tempPath = `./../../tmp/speech_${Date.now()}.wav`;
                    await Bun.write(tempPath, wavData);
                    const audioProcess = Bun.spawn(["afplay", tempPath]); 

                    const runAnimation = async () => {
                        const FPS = 12
                        const chunkSize = Math.floor(24000 / FPS) * 2;

                        const dataStart = 44;
                        let smoothed = 0;
                        for (let i = dataStart; i < wavData.byteLength-1; i += chunkSize) {
                            const chunk = wavData.subarray(i, i + chunkSize);

                            const volume = getVolume(chunk, 0.3);
                            smoothed = smoothed * 0.2 + volume * 0.7;
                            await expressionController.setMouthVolume(smoothed);
                            await new Promise(r => setTimeout(r, 1000 / FPS));
                        }

                        await expressionController.setMouthVolume(0);
                    }

                    await Promise.all([
                        audioProcess.exited,
                        runAnimation()
                    ])
                    await Bun.spawn(["rm", tempPath]);
                    
                }
        }

        function pushSentence(s: string) {
            if (s.length > 1){
                sentences.push(s);
                if (sentIndex === recvIndex) {
                    websocket.send(sentences[sentIndex++] ?? "");
                }
            }
        }

        for await (const chunk of this.ai.run(prompt)) {
            buffer += chunk;
            const parts = buffer.split(/(?<=[.!?])/);
            buffer = parts.pop() || "";
            for (const p of parts) pushSentence(p.trim());
        }

        if (buffer.trim()) pushSentence(buffer.trim());
        isGenerationDone = true;

        // if (sentences.length === 0) resolve()
        // else if (sentIndex === sentences.length && recvIndex === sentences.length) resolve()
        })
    }   
}

export default Bridge;

// const bridge = new Bridge();
// // await expressionController.startTalking();
// await bridge.run("Hello, how are you?");
