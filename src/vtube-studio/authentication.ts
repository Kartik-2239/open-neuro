import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AUTH_TOKEN_PATH = path.join(__dirname, "../../auth-token.txt");

export function setAuthToken(authenticationToken: string) {
    fs.writeFileSync(AUTH_TOKEN_PATH, authenticationToken, {
      encoding: "utf-8",
    });
}
  
export function getAuthToken(): string {
    try {
        return fs.readFileSync(AUTH_TOKEN_PATH, "utf-8").trim();
    } catch (error) {
        return "";
    }
}