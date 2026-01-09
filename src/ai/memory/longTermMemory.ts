import type { Memory } from "../../types/ai.types";
import { JSONStorage } from "../../storage";
import { v4 as uuidv4 } from 'uuid';

interface LongTerm {
    memoryId: string;
    memory: string;
    createdAt: number;
}

export default class LongTermMemory implements LongTerm {
    memoryId: string;
    memory: string;
    createdAt: number;
    private jsonStorage: JSONStorage;
    constructor(memoryId: string, memory: string) {
        this.memoryId = memoryId;
        this.memory = memory;
        this.createdAt = Date.now();
        this.jsonStorage = new JSONStorage("/Users/kartikkannan/Desktop/open-neuro/src/storage/data/memory/memory.json");
    }
    async searchMemory(query: string): Promise<Memory[]> {
        // search the long term memory for the query
        const req: Memory[] = [];
        console.log("query: ", query.split(" "));
        const data: Memory[] = await this.jsonStorage.read();
        for (const element of query.split(" ")) {
            const memory = data.filter((item: Memory) => item.memory.includes(element));
            if (memory) {
                req.push(...memory);
            }
        }
        const uniqueReq: Memory[] = req.filter((item, index, self) =>
            index === self.findIndex((t) => t.memory === item.memory)
        );
        return uniqueReq;
    }
    async addMemory(memory: string) {
        // Check if this memory already exists to prevent duplicates
        const existingMemories = await this.jsonStorage.read();
        const isDuplicate = existingMemories.some(
            (item: Memory) => item.memory.trim().toLowerCase() === memory.trim().toLowerCase()
        );
        
        if (isDuplicate) {
            return;
        }
        
        this.memory = memory;
        this.createdAt = Date.now();
        this.memoryId = uuidv4(); // Generate new ID for each memory
        await this.jsonStorage.append({ memoryId: this.memoryId, memory: this.memory, createdAt: this.createdAt });
    }
    async getMemory(memoryId: string): Promise<Memory> {
        // get the memory from the long term memory
        const data: Memory[] = await this.jsonStorage.read();
        const memory = data.find((item: Memory) => item.memoryId === memoryId);
        if (!memory) {
            throw new Error("Memory not found");
        }
        return memory;
    }
}

export const longTermMemory = new LongTermMemory(uuidv4(), "");

await longTermMemory.addMemory("i absolutely love strawberries and please add it to the long term memory")
console.log( "returned: ", await longTermMemory.searchMemory("I love"));