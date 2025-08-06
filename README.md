NEXUS AI Chat Application
A modern, cyberpunk-themed chat application built with an Angular frontend and a FastAPI backend, powered by the Groq AI API. The app features real-time streaming responses, multiple AI models, theme switching, conversation persistence, and a responsive UI with animations.
Table of Contents

Features
Project Structure
Prerequisites
Backend Setup
Frontend Setup
Running the Application
Testing
Troubleshooting
Contributing
License

Features

Real-Time Streaming: Streams AI responses using Server-Sent Events (SSE) for a smooth chat experience.
Conversation Persistence: Stores chat history in SQLite, accessible via conversation_id.
Multiple AI Models: Supports Groq models (e.g., Llama 3 70B, Mixtral 8x7B, Gemma 7B IT).
Theme Switching: Cyber, Neon, Dark, and Light themes with animations and gradient effects.
Responsive UI/UX: Cyberpunk-inspired design with particles, glowing effects, and responsive layouts.
Chat History: Load and clear conversation history seamlessly.
Space Handling: Properly displays spaces and special characters in chat messages.

Project Structure
nexus-ai-chat/
├── backend/
│   ├── main.py              # FastAPI backend with SSE streaming and SQLite
│   ├── requirements.txt     # Backend dependencies
│   ├── .env                # Environment variables (GROQ_API_KEY)
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.module.ts          # Angular module
│   │   │   ├── app.component.ts       # Main component logic
│   │   │   ├── app.component.html     # Main component template
│   │   │   ├── app.component.scss     # Cyberpunk-themed styles
│   │   │   ├── chat.service.ts        # Service for API communication
│   │   ├── styles.scss                # Global styles
│   │   ├── index.html                 # Main HTML file
│   ├── package.json                   # Frontend dependencies
│   ├── angular.json                   # Angular configuration
├── README.md                         # This file

Prerequisites

Python 3.8+: For the backend.
Node.js 18+ and npm: For the frontend.
Groq API Key: Obtain from https://console.groq.com/.
Git: For cloning the repository (optional).

Backend Setup

Navigate to the Backend Directory:
cd backend


Create a Virtual Environment (optional but recommended):
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate


Install Dependencies:Create or update requirements.txt:
fastapi==0.115.0
uvicorn==0.30.6
groq==0.11.0
python-dotenv==1.0.1

Install:
pip install -r requirements.txt


Configure Environment Variables:Create a .env file in the backend directory:
GROQ_API_KEY=your_groq_api_key_here

Replace your_groq_api_key_here with your Groq API key.

Run the Backend:
python main.py

The backend runs on http://127.0.0.1:8000.


Frontend Setup

Navigate to the Frontend Directory:
cd frontend


Install Dependencies:Ensure package.json is set up (see package.json in the frontend code):
npm install


Run the Frontend:
ng serve

The frontend runs on http://localhost:4200.


Running the Application

Start the Backend:
cd backend
python main.py


Start the Frontend:
cd frontend
ng serve


Access the App:Open http://localhost:4200 in a browser. You should see the NEXUS AI interface with a welcome screen, theme selector, model selector, and chat input.


Testing
Backend Testing

Test the Stream Endpoint:
curl -X POST http://127.0.0.1:8000/api/stream \
-H "Content-Type: application/json" \
-d '{"message": "Hi! It is nice to meet you", "model": "llama3-70b-8192", "conversation_id": null}'

Expected output (SSE format):
data: Hi! It's nice to meet you too!
data: I'm here to help with any questions you have.
data: [DONE]
data: {"conversation_id": "<uuid>"}


Test History Endpoint:
curl http://127.0.0.1:8000/api/history/<conversation_id>

Replace <conversation_id> with the UUID from the stream response.

Test Clear History:
curl -X DELETE http://127.0.0.1:8000/api/history/<conversation_id>



Frontend Testing

Open the App:Navigate to http://localhost:4200.
Send a Message:Type "Hi! It is nice to meet you" and verify that the response displays with correct spacing.
Check History:Refresh the page to ensure previous messages load (if conversation_id is stored).
Clear Chat:Click the "Clear Chat" button and confirm the chat resets.
Theme Switching:Test all themes (Cyber, Neon, Dark, Light) to ensure text readability.
Model Selection:Switch between models (e.g., Llama 3, Mixtral) and verify responses.

UI/UX Verification

Spacing: Ensure messages display with proper spaces (e.g., "It's" not "It’s" or "Its").
Animations: Check the typing indicator, message slide-ins, and particle effects.
Responsive Design: Test on mobile and desktop to confirm layout consistency.
Developer Tools: Use the browser’s Network tab to verify SSE responses and the Elements tab to check .message-text styles (white-space: pre-wrap).

Troubleshooting

Spaces Not Displaying:
Verify the backend’s SSE response in the browser’s Network tab (e.g., data: It's nice).
Check .message-text and .message-content styles in the browser’s Elements tab to ensure white-space: pre-wrap is applied.


Backend Errors:
Ensure the Groq API key is valid at https://console.groq.com/.
Check chat_history.db is created in the backend directory.


Frontend Errors:
Run npm install if dependencies are missing.
Check the console for errors related to localforage or HTTP requests.


CORS Issues:
Ensure the backend’s CORS allow_origins includes http://localhost:4200.


API Limits:
Verify Groq API usage limits at https://x.ai/api.



Contributing

Fork the repository.
Create a feature branch (git checkout -b feature/YourFeature).
Commit changes (git commit -m 'Add YourFeature').
Push to the branch (git push origin feature/YourFeature).
Open a pull request.

License
This project is licensed under the MIT License. See the LICENSE file for details.