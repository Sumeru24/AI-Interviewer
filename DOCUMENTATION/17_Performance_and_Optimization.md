# 17. Performance and Optimization

## Implemented Optimizations

| Area | Implementation |
|---|---|
| Async backend | FastAPI async routes and async SQLAlchemy |
| Graph latency | Combined intent/answer analysis node comment indicates concurrent avoidance of cumulative latency |
| Voice startup | Heavy LiveKit imports deferred and resources bootstrapped before room connection |
| LangGraph state | Append-only reducers prevent state overwrite for transcript/questions |
| Session isolation | LangGraph MemorySaver keyed by `thread_id = interview_{id}` |
| Database checkpoints | Final turn state is persisted separately from in-memory graph state |
| Frontend remote cache | TanStack Query dependency and query usage in frontend |
| API refresh | Deduplicated refresh promise on frontend |
| Sandbox limits | Timeout, memory, and CPU settings |

## Scaling Considerations

The API and agent are separate processes. PostgreSQL is horizontally limited by normal database scaling; Redis can support shared state. LangGraph MemorySaver is process-local, so multi-agent replicas need a shared/external checkpoint strategy. The Docker sandbox needs resource governance and preferably a separate isolated worker pool.

## Bottlenecks

- External LLM and STT/TTS latency.
- Report generation can be LLM-heavy.
- PDF parsing and LLM resume extraction are background tasks but still provider-dependent.
- Docker container startup/execution.
- PostgreSQL JSON and transcript payload size.
- Large report payloads in JSON columns.

## Practical Defenses

Use connection pooling, external Redis, per-user/rate limits, provider timeouts, report queue workers, and sandbox worker isolation for production scale. Add metrics for turn latency, report latency, LLM provider latency, and sandbox execution duration.
