import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root',
})
export class ChatService {
    private apiUrl = 'http://127.0.0.1:8000/api/stream';

    constructor(private http: HttpClient) { }

    async sendMessage(
        message: string,
        model: string,
        conversationId: string | null,
        onChunk: (chunk: string) => void
    ): Promise<void> {
        const requestBody = {
            message,
            model,
            conversation_id: conversationId,
        };

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error('Response body is not readable');
            }

            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6).trim();
                        if (data && data !== '[DONE]') {
                            onChunk(data);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Chat service error:', error);
            throw error;
        }
    }
}