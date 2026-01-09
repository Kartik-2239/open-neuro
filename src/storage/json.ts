import type { Memory } from "../types/ai.types";
import fs from "fs";
import path, { dirname } from "path";

export class JSONStorage {
    private filePath: string;
    private lock: Promise<void> = Promise.resolve();

    constructor() {
        this.filePath = path.join(import.meta.dirname, "../storage/data/memory/memory.json");
    }

    async read(): Promise<Memory[]> {
        // Wrap read in lock to prevent race conditions
        return this.lock.then(async () => {
            const file = Bun.file(this.filePath);

            if (!(await file.exists())) {
                await Bun.write(this.filePath, JSON.stringify([], null, 2));
                return [];
            }

            const text = await file.text();
            if (!text.trim()) return [];

            return JSON.parse(text);
        });
    }

    async write(data: Memory[]) {
        // Wrap write in lock to prevent race conditions
        this.lock = this.lock.then(async () => {
            await Bun.write(
                this.filePath,
                JSON.stringify(data, null, 2)
            );
        });
        return this.lock;
    }

    async append(memory: Memory) {
        this.lock = this.lock.then(async () => {
            const data = await this.read();
            data.push(memory);
            await this.write(data);
        });

        return this.lock;
    }
}
