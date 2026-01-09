
import type { ChatCompletion } from "openai/resources/chat/completions.mjs";
import type { Response } from "../../types/ai.types";
export function parseResponse(response: ChatCompletion): Response {
    const message = response.choices[0]?.message?.content;
    const promptTokens = response.usage?.prompt_tokens;
    const completionTokens = response.usage?.completion_tokens;
    return <Response>{
        message: message || "",
        promptTokens: promptTokens || 0,
        completionTokens: completionTokens || 0,
    };
}