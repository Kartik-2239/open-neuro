import { OpenAI } from "openai";
import SessionMemory from "./memory/sessionMemory";
import LongTermMemory from "./memory/longTermMemory";
import { v4 as uuidv4 } from 'uuid';
import { personalityPrompt } from "./prompts/personality";
import type { Memory } from "../types/ai.types";
import { generateText, streamText, type ModelMessage } from "ai";
import { content } from "@elevenlabs/elevenlabs-js/api/resources/studio/resources/projects";
import { createOpenRouter } from '@openrouter/ai-sdk-provider';


export default class Ai {
    public sessionMemory: SessionMemory;
    public sessionId: string;
    // public longTermMemory: LongTermMemory;

    constructor() {
        this.sessionMemory = new SessionMemory();
        this.sessionId = uuidv4();
        this.sessionMemory.addMessage(this.sessionId, "system", personalityPrompt);
        const memoryId = uuidv4();
        // this.longTermMemory = new LongTermMemory(memoryId, "");
    }
    // async toBeAddedToLongTermMemory(content: string): Promise<boolean> {
    //     const response = await this.openai.chat.completions.create({
    //         model: "openai/gpt-oss-20b",
    //         messages: [
    //             { role: "user", content: content + ` \n\n If the content is not absolutely relevant to the long term memory for a vtuber ai model, return false, otherwise return true
    //                 some examples of what is relevant:
    //                 - i like strawberries
    //                 ` }
    //         ]
    //     });
    //     const data = response.choices[0]?.message?.content;
    //     console.log("toBeAddedToLongTermMemory", data);
    //     return data?.toLowerCase().includes("true") ?? false;
    // }

    async *run(prompt: string){
        const messages = this.sessionMemory.getMessagesForAPI(this.sessionId);
        // const memories = await this.longTermMemory.searchMemory(prompt);
        // console.log("memories", memories);
        // if (memories.length > 0){
        //     prompt += ` \n\n here are the memories that might be relevant to the prompt: ${memories.map((item: Memory) => item.memory).join(", ")}`
        // }
        const newMessages = [...(messages || []), { role: "user", content: prompt }];
        const compatibleMessages: ModelMessage[] = newMessages.map((val)=>{
            if (val.role === "user" || val.role === "assistant"){
                return {
                    role: val.role,
                    content: val.content
                }
            }else {
                return {
                    role: "user",
                    content: val.content
                }
            }
        })  
        const openrouter = createOpenRouter({
            apiKey: process.env.OPENROUTER_API_KEY
        })
        const { textStream } = await streamText({
            model: openrouter("x-ai/grok-4.1-fast"),
            system: `you are an ai vtuber, write the first word as the emotion of the sentence, for example:- "[HAPPY] i love strawberries", "[ANGRY] how can you call me a dummy. available emotions :- HAPPY, SAD, ANGRY, SURPRISED, NEUTRAL, CROWN, CAT_EARS, TONGUE, WHITE_EYES, WINGS, SMIRK_LEFT, LOVE_EYES, CONTROLLER, MONEY_EYES, SMIRK_RIGHT, CONFUSED, UNBOUND_HAIR, STREAM_SUIT, PONYTAIL", do not be cringe, don't keep saying weird ass cringey things, try to be a normal vtuber who is more of a chill person than a super energetic anime girl.`,
            messages: compatibleMessages,
        });
        var textComplete = ""
        for await (const textPart of textStream){
            textComplete += textPart
            // console.log(textPart)
            yield textPart
        }
        this.sessionMemory.addMessage(this.sessionId, "assistant", textComplete);

        // const toBeAddedToLongTermMemory = await this.toBeAddedToLongTermMemory(parseResponse(response).message);
        // if (toBeAddedToLongTermMemory) {
        //     console.log("Adding to long term memory");
        //     await this.longTermMemory.addMemory(prompt);
        // }
        // console.log("response: ", text);
        // return text
    }
}

// const ai = new Ai();
// ai.run("what do i like").then((data)=>{
//     console.log(1,data);
// });