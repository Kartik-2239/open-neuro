interface Session {
    sessionId: string;
    messages: { role: string; content: string; timestamp: number }[];
    createdAt: number;
}
export default class SessionMemory {
    private sessions: Map<string, Session>;
    constructor() {
      this.sessions = new Map();
    }
  
    getSession(sessionId: string) {
      if (!this.sessions.has(sessionId)) {
        this.sessions.set(sessionId, {
          sessionId: sessionId,
          messages: [],
          createdAt: Date.now()
        });
      }
      return this.sessions.get(sessionId);
    }
  
    addMessage(sessionId: string, role: string, content: string) {
      const session = this.getSession(sessionId);
      session?.messages.push({
        role: role,        // "user" or "assistant"
        content: content,
        timestamp: Date.now()
      });
    }
  
    getHistory(sessionId: string) {
      const session = this.getSession(sessionId);
      return session?.messages;
    }
  
    clearSession(sessionId: string) {
      this.sessions.delete(sessionId);
    }
  
    getMessagesForAPI(sessionId: string) {
      const session = this.getSession(sessionId);
      if (session){
        return session?.messages.map(msg => ({
          role: msg.role,
          content: msg.content
        }));
      }else {
        return []
      }
    }
  }