# Chaos Engineering Roadmap

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For resilience theory (circuit breakers, bulkheads, the chaos protocol) → [`learning/resilience.md`](../learning/resilience.md)
> For resilience implementation rules → [`reference/resilience.md`](../reference/resilience.md)
> For SLI targets to measure against → [`operational/sre-slos.md`](../operational/sre-slos.md)

> [!CAUTION]
> **Phase 4 only. Do not run chaos experiments before Phase 4.**
> Chaos experiments are only valid when observability (structured logging, metrics) is established. Without it, you cannot measure the steady state or validate recovery. See [`operational/sre-slos.md`](../operational/sre-slos.md) for the SLI baseline required first.

## The Chaos Protocol

We implement chaos via Game Days.
1. Define the steady state (e.g., P95 response time is 30ms, error rate < 1%).
2. Introduce a realistic failure.
3. Validate that the system degrades gracefully or recovers.
4. If it fails, document an incident report and execute remediation tasks.

### Experiment 1: The Socket Blackhole
- **Action**: Use `tc` (Traffic Control) or Docker network disconnects to drop 100% of packets going to the Redis port.
- **Hypothesis**: The rate limiting factory fails closed without crashing the application. Background jobs freeze their states and wait (no data loss).
- **Measurement**: PM2 logs and Liveness status.

### Experiment 2: The Silent Choke
- **Action**: Inject a 5-second `setTimeout` into a mock of a major integration (like Twitter API).
- **Hypothesis**: The Bulkhead limits concurrent requests to 10. The Circuit Breaker eventually trips `OPEN` after 50% timeouts. Future endpoints return an immediate `503 Service Unavailable`, preventing the Node.js event loop from crashing.

### Experiment 3: Process Decapitation
- **Action**: Randomly send `SIGTERM` to worker PM2 containers mid-processing.
- **Hypothesis**: BullMQ correctly identifies the lock timeout and moves the job to the `failed/stalled` queue, allowing the recovery scanner to re-queue it when the container reboots.
