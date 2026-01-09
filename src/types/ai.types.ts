type Memory = {
    memoryId: string;
    memory: string;
    createdAt: number;
}

type Session = {
    sessionId: string;
    messages: { role: string; content: string; timestamp: number }[];
    createdAt: number;
}

type Response = {
    message: string;
    promptTokens: number;
    completionTokens: number;
}

export type { Memory, Session, Response };