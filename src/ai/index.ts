import { OpenAI } from "openai";
import { z } from "zod";
import SessionMemory from "./memory/sessionMemory";
import LongTermMemory from "./memory/longTermMemory";
import { v4 as uuidv4 } from 'uuid';
import { parseResponse } from "./utils/responseParser";
import type { ChatCompletion } from "openai/resources/chat/completions.mjs";
import { personalityPrompt } from "./prompts/personality";
import type { Memory } from "../types/ai.types";

export default class Ai {
    private openai: OpenAI;
    public sessionMemory: SessionMemory;
    public sessionId: string;
    public longTermMemory: LongTermMemory;

    constructor() {
        this.openai = new OpenAI({
            baseURL: "https://api.groq.com/openai/v1",
            apiKey: process.env.GROQ_API_KEY!,
        });
        this.sessionMemory = new SessionMemory();
        this.sessionId = uuidv4();
        this.sessionMemory.addMessage(this.sessionId, "system", personalityPrompt);
        const memoryId = uuidv4();
        this.longTermMemory = new LongTermMemory(memoryId, "");
    }
    async apiCall(messages: { role: string; content: string }[]): Promise<ChatCompletion> {
        const response = await this.openai.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: messages as any,
        });
        return response;
    }
    async toBeAddedToLongTermMemory(content: string): Promise<boolean> {
        const response = await this.openai.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                { role: "user", content: content + ` \n\n If the content is not absolutely relevant to the long term memory for a vtuber ai model, return false, otherwise return true
                    some examples of what is relevant:
                    - i like strawberries
                    
                    ` }
            ]
        });
        const data = response.choices[0]?.message?.content;
        console.log("toBeAddedToLongTermMemory", data);
        return data?.toLowerCase().includes("true") ?? false;
    }

    async run(prompt: string){
        const messages = this.sessionMemory.getMessagesForAPI(this.sessionId);
        const memories = await this.longTermMemory.searchMemory(prompt);
        console.log("memories", memories);
        const newMessages = [...(messages || []), { role: "user", content: prompt + ` \n\n here are the memories that might be relevant to the prompt: ${memories.map((item: Memory) => item.memory).join(", ")}` }];
        const response = await this.apiCall(newMessages);
        this.sessionMemory.addMessage(this.sessionId, "assistant", parseResponse(response).message);

        const toBeAddedToLongTermMemory = await this.toBeAddedToLongTermMemory(parseResponse(response).message);
        if (toBeAddedToLongTermMemory) {
            console.log("Adding to long term memory");
            await this.longTermMemory.addMemory(prompt);
        }
        console.log("response", parseResponse(response).message);
        return parseResponse(response).message;
    }
}

// const ai = new Ai();
// ai.run("what do i like").then((data)=>{
//     console.log(1,data);
// });