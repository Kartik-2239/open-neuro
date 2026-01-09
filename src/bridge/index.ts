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
    async getEmotionFromResponse(response: string) {
        const openai = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: "https://api.groq.com/openai/v1",
        });
        const res = await openai.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [{ role: "user", content: response + "What emotion should the vtuber be in based on the response?, enum values are: " + Object.values(Emotion).join(", ") + "Onle return the emotion, no other text" }],
        });
        if (!res.choices[0]?.message?.content) {
            return Emotion.NEUTRAL;
        }
        const m = res.choices[0].message.content;
        console.log("Emotion from response:", m);
        let emotion = null;
        Object.values(EMOTION_TO_EXPRESSION).forEach((value) => {
            if (value.includes(m)) {
                emotion = value;
                return;
            }
        });
        return emotion;
    }
    async run(prompt: string) {
        const response = await this.ai.run(prompt);
        // console.log("Executing command: python", process.cwd() + "/local-tts-cli/cli.py", response);
        // exec(`${process.cwd()}/local-tts-cli/.venv/bin/python ${process.cwd()}/local-tts-cli/cli.py "${response}"`, async (error, stdout, stderr) => {
        //     if (error) {
        //         console.error("Error executing command:", error);
        //     }
        //     console.log("stdout:", stdout);
        //     await expressionController.startTalking();
        // });
        const emotion = await this.getEmotionFromResponse(response);
        if (emotion) {
            await expressionController.setEmotion(emotion);
        }
        const pythonProcess = spawn(`${process.cwd()}/local-tts-cli/.venv/bin/python`, [process.cwd() + "/local-tts-cli/cli.py", response]);
        pythonProcess.stdout.on("data", async (data) => {
            const output = data.toString();
            console.log("stdout:", output);
            if (output.includes("playing audio")) {
                await expressionController.startTalking();
            }
        });
        // pythonProcess.stderr.on("data", (data) => {
        //     console.error("stderr:", data.toString());
        // });
        pythonProcess.on("close", async (code) => {
            console.log("child process exited with code", code);
            await expressionController.reset();
        });
    }
}

export default Bridge;

// const bridge = new Bridge();
// // await expressionController.startTalking();
// await bridge.run("Hello, how are you?");
