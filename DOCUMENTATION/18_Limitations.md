# 18. Limitations

1. **AI output is probabilistic.** Structured schemas reduce format errors but do not guarantee correctness or fairness.
2. **External-provider dependence.** Groq, Google, and LiveKit availability and credentials affect core workflows.
3. **LangGraph checkpoint scope.** MemorySaver is in-process; database checkpointing is a separate persistence bridge.
4. **Docker privilege.** Development mounting of `/var/run/docker.sock` is a high-risk deployment choice.
5. **No broad E2E coverage.** Tests cover only selected backend behaviors.
6. **JSON-heavy data.** Conversation/report data is flexible but less normalized and harder to query.
7. **Report evidence quality.** Insufficient transcript/code data can limit report confidence.
8. **Time/session consistency.** Interview duration is enforced through application timestamps and route checks.
9. **No employer/recruiter workflow.** The verified system is candidate-focused.
10. **No proven load benchmark.** README claims should be supported by actual benchmark evidence before making a claim.
11. **No distributed sandbox quota model.** Sandbox resource limits are local/container-level settings.
12. **Legacy token support.** Local-storage bearer support remains for compatibility and is less secure than HttpOnly cookies.
