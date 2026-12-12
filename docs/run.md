Start the app from scratch with the commands below. Use the Register page to create your first account — the database starts empty.

1. First-time setup
cd "C:\Users\sumer\Downloads\ai interviewer example\AI-interview"

# Optional: backend secrets for AI/voice features
Copy-Item .env.example .env
notepad .env
# Fill in GROQ_API_KEY, LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET

# Frontend environment
@"
NEXT_PUBLIC_API_URL=http://localhost:8003
NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880
"@ | Set-Content frontend\.env.local

# Install frontend dependencies
cd frontend
npm.cmd install
cd ..

# Sandbox images needed for code execution (one time)
docker pull python:3.11-slim
docker pull node:20-slim

# Build and start Postgres, Redis, and the API
docker compose up -d --build db redis api
Verify the backend:
Invoke-RestMethod http://localhost:8003/health
Expected: {"status":"healthy","service":"interviewai"}
2. Start the app (every time)
Terminal 1 — backend:
cd "C:\Users\sumer\Downloads\ai interviewer example\AI-interview"
docker compose up -d db redis api
Terminal 2 — frontend:
cd "C:\Users\sumer\Downloads\ai interviewer example\AI-interview\frontend"
npm.cmd run dev -- -p 3001
If port 3000 is free, you can use the default instead:
npm.cmd run dev
Then open:
- Frontend: http://localhost:3001
- API health: http://localhost:8003/health
- API docs: http://localhost:8003/docs
3. Stop everything
Stop the frontend in its terminal with Ctrl+C, then:
cd "C:\Users\sumer\Downloads\ai interviewer example\AI-interview"
docker compose stop
Full shutdown:
docker compose down          # keeps database data
docker compose down -v       # also deletes database and Redis data
4. Optional: enable the voice/AI interviewer
The voice interviewer uses Groq for the LLM/STT and LiveKit Inference for Cartesia TTS. It requires Groq and LiveKit credentials.
LiveKit Inference manages TTS access, rate limits, and usage; check your LiveKit plan for pricing.
After filling .env, start the agent:
cd "C:\Users\sumer\Downloads\ai interviewer example\AI-interview"
docker compose up -d agent
docker logs -f interviewai_agent
Start a local LiveKit server:
docker run -d --name livekit-server `
  -p 7880:7880 `
  -p 7881:7881 `
  -p 7882:7882/udp `
  -e LIVEKIT_KEYS="devkey: secret" `
  livekit/livekit-server --dev --bind 0.0.0.0
Then set these in .env and restart the API and agent:
GROQ_API_KEY=your-groq-api-key
LIVEKIT_URL=ws://YOUR_LAN_IP:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
docker compose up -d --force-recreate api agent
Use the machine's LAN IP (not localhost) because the browser and containers must reach the same LiveKit server.
5. Troubleshooting
If npm is blocked by PowerShell:
npm.cmd install
npm.cmd run dev -- -p 3001
If port 3001 is already in use, stop the old server:
Get-NetTCPConnection -LocalPort 3001 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
If port 3000 is occupied by a stale process:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
Do not run docker compose up -d without listing services unless .env has LiveKit credentials — otherwise the agent container will keep restarting.