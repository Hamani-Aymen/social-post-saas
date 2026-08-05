import { GRAPH_CONNECT_TIMEOUT_MS, graphFetch, graphHttpAgent } from './graph-http';

describe('graph-http', () => {
  it('exports a 60s connect budget and a shared Agent', () => {
    expect(GRAPH_CONNECT_TIMEOUT_MS).toBe(60_000);
    expect(graphHttpAgent).toBeDefined();
    expect(typeof graphFetch).toBe('function');
  });
});
