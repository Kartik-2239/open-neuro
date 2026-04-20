import { exec, spawn } from "child_process";
import { expressionController } from "../vtube-studio/expressionController";
import { resolve } from "bun";
import Ai from "../ai";
import { createAudioStreamFromText } from "../tts";
import { Emotion, initializeConnection, reset, setEmotion, startTalking, stopTalking } from "../vtube-studio";
import OpenAI from "openai";
import { connect } from "../vtube-studio/connection";
import { EMOTION_TO_EXPRESSION } from "../vtube-studio/emotionMap";
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class Bridge {
    private ai: Ai;
    constructor() {
        this.ai = new Ai();
    }

    async run(prompt: string) {
        await connect();

        let buffer = "";
        const sentences: string[] = [];
        let sentIndex = 0; 
        let recvIndex = 0;

        const websocket = new WebSocket("ws://localhost:8000/ws")

        websocket.onopen = () => console.log("websocket connected")
        websocket.onclose = () => console.log("websocket closed")

        websocket.onmessage = async (event) => {
            console.log(event.data)
            if (event.data === "start_talking"){
                const currentSentence = sentences[sentIndex - 1]; // sentIndex is incremented when sending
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

                await expressionController.startTalking()
            }else if(event.data === "stop_talking"){
                await expressionController.stopTalking()
                await expressionController.setEmotion(Emotion.NEUTRAL)
                recvIndex++;
                if (sentIndex < sentences.length) {
                    websocket.send(sentences[sentIndex++] ?? "");
                }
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
        // const pythonProcess = spawn(`${process.cwd()}/local-tts-cli/.venv/bin/python`, [process.cwd() + "/local-tts-cli/cli.py", textPart]);
        // pythonProcess.stdout.on("data", async (data) => {
        //     const output = data.toString();
        //     console.log("stdout:", output);
        //     if (output.includes("playing audio")) {
        //         await expressionController.startTalking();
        //     }
        // });
        // pythonProcess.on("close", async (code) => {
        //     console.log("child process exited with code", code);
        //     await expressionController.reset();
        // });
    }
}

export default Bridge;

// const bridge = new Bridge();
// // await expressionController.startTalking();
// await bridge.run("Hello, how are you?");
