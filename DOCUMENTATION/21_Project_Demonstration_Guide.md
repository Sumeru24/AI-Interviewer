# 21. Project Demonstration Guide

## 10-Minute Demo Script

1. **Problem:** Explain that static interview tools lack voice, context, code, and feedback.
2. **Architecture:** Show the architecture diagram and identify Next.js, FastAPI, PostgreSQL, Redis, LiveKit, LangGraph, and Docker.
3. **Login:** Register or log in; explain HttpOnly cookies and refresh sessions.
4. **Resume:** Upload a resume and show pending/completed analysis.
5. **Interview setup:** Create interview with resume, job description, style, and duration.
6. **Voice:** Start interview and join LiveKit; explain STT/LLM/TTS.
7. **Adaptation:** Answer or request a code topic; show the graph response.
8. **Code:** Submit code and show stdout/stderr/exit code.
9. **Completion:** Complete interview and explain persistence.
10. **Report:** Open report and demonstrate scores, mistakes, roadmap, and evidence.
11. **Analytics:** Show skill progression/comparison.
12. **Limitations:** Explain external provider, sandbox, and checkpoint trade-offs.

## Demonstration Safety

- Use test credentials and a disposable candidate account.
- Do not show real API keys or secrets.
- Use small code submissions and a bounded duration.
- Ensure Docker, PostgreSQL, Redis, and LiveKit services are healthy before review.
- Have screenshots or logs as fallback if a live external provider fails.

## Expected Live Questions

The examiner may ask how login survives page refresh, how the agent finds the interview, how state is persisted, how code is isolated, how report evidence is generated, and what fails if Docker or LiveKit is unavailable.
