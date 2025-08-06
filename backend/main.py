from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from groq import AsyncGroq
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import asyncio
import sqlite3
import uuid
from typing import Optional
from datetime import datetime
import json

load_dotenv()
app = FastAPI()

# Add CORS middleware to allow cross-origin requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],  # Adjust to your frontend's origin
    allow_credentials=True,
    allow_methods=["*"],  # Allow POST, OPTIONS, etc.
    allow_headers=["*"],  # Allow all headers
)

client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect("chat_history.db")
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id TEXT,
            role TEXT,
            content TEXT,
            model TEXT,
            timestamp DATETIME
        )
    """)
    conn.commit()
    conn.close()

init_db()

# Define request body model
class ChatRequest(BaseModel):
    message: str
    model: str
    conversation_id: Optional[str] = None

# Define response model for message history
class MessageResponse(BaseModel):
    role: str
    content: str
    model: str
    timestamp: str

async def get_ai_response(message: str, model: str, conversation_id: str):
    try:
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful AI assistant."},
                {"role": "user", "content": message},
            ],
            stream=True,
        )
        async for chunk in response:
            content = chunk.choices[0].delta.content
            if content:
                # Ensure spaces are preserved by encoding content
                encoded_content = json.dumps(content)[1:-1]  # Remove quotes from JSON string
                yield f"data: {encoded_content}\n\n"
        yield "data: [DONE]\n\n"
    except Exception as e:
        encoded_error = json.dumps(f"Error: {str(e)}")[1:-1]
        yield f"data: {encoded_error}\n\n"

def save_message(conversation_id: str, role: str, content: str, model: str):
    conn = sqlite3.connect("chat_history.db")
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO messages (conversation_id, role, content, model, timestamp)
        VALUES (?, ?, ?, ?, ?)
        """,
        (conversation_id, role, content, model, datetime.now())
    )
    conn.commit()
    conn.close()

@app.post("/api/stream")
async def stream_chat(request: ChatRequest):
    # Generate or use conversation_id
    conversation_id = request.conversation_id if request.conversation_id else str(uuid.uuid4())

    # Save user message
    save_message(conversation_id, "user", request.message, request.model)

    async def stream():
        full_response = ""
        async for text in get_ai_response(request.message, request.model, conversation_id):
            if text.startswith("data: ") and not text.startswith("data: [DONE]") and not text.startswith("data: Error:"):
                full_response += text[6:].strip("\n\n")  # Remove "data: " and newlines
            yield text
        if full_response:
            save_message(conversation_id, "assistant", full_response, request.model)
        yield f"data: {json.dumps({'conversation_id': conversation_id})}\n\n"

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )

@app.get("/api/history/{conversation_id}", response_model=list[MessageResponse])
async def get_history(conversation_id: str):
    conn = sqlite3.connect("chat_history.db")
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT role, content, model, timestamp FROM messages
        WHERE conversation_id = ? ORDER BY timestamp ASC
        """,
        (conversation_id,)
    )
    messages = [
        MessageResponse(
            role=row[0],
            content=row[1],
            model=row[2],
            timestamp=row[3]
        ) for row in cursor.fetchall()
    ]
    conn.close()
    return messages

@app.delete("/api/history/{conversation_id}")
async def clear_history(conversation_id: str):
    conn = sqlite3.connect("chat_history.db")
    cursor = conn.cursor()
    cursor.execute("DELETE FROM messages WHERE conversation_id = ?", (conversation_id,))
    conn.commit()
    conn.close()
    return {"message": "Chat history cleared"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)