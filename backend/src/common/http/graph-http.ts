import { Agent, fetch as undiciFetch } from 'undici';

/** TCP connect budget for Meta Graph (default undici/global fetch is 10s). */
export const GRAPH_CONNECT_TIMEOUT_MS = 60_000;

/**
 * Shared dispatcher for all Graph calls (adapter, OAuth token exchange, etc.).
 * Longer connect timeout addresses Nest-side UND_ERR_CONNECT_TIMEOUT while
 * interactive Node fetch to the same host succeeds within a few seconds.
 */
export const graphHttpAgent = new Agent({
  connect: { timeout: GRAPH_CONNECT_TIMEOUT_MS },
  bodyTimeout: 120_000,
  headersTimeout: 60_000,
});

/** Init accepted by Graph helpers (DOM FormData + undici dispatcher). */
export type GraphFetchInit = {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit | null;
  signal?: AbortSignal;
};

/** Undici fetch bound to {@link graphHttpAgent}. */
export function graphFetch(input: string | URL, init?: GraphFetchInit): Promise<Response> {
  return undiciFetch(input, {
    ...init,
    dispatcher: graphHttpAgent,
  } as Parameters<typeof undiciFetch>[1]) as unknown as Promise<Response>;
}
