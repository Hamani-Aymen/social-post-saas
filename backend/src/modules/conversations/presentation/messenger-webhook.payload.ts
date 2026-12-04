/** Minimal Meta Messenger webhook payload shapes we care about (text messages). */

export interface MessengerMessagingEvent {
  sender?: { id?: string };
  recipient?: { id?: string };
  timestamp?: number;
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
    attachments?: unknown[];
  };
}

export interface MessengerEntry {
  id?: string;
  time?: number;
  messaging?: MessengerMessagingEvent[];
}

export interface MessengerWebhookBody {
  object?: string;
  entry?: MessengerEntry[];
}

export interface ParsedIncomingMessage {
  platformPageId: string;
  customerPsid: string;
  text: string;
  metaMessageId: string;
  timestamp: Date;
}

/**
 * Extract inbound text messaging events.
 * Ignores echoes, attachment-only, and events without text/mid/sender.
 */
export function parseIncomingMessages(body: MessengerWebhookBody): ParsedIncomingMessage[] {
  if (body.object !== 'page' || !Array.isArray(body.entry)) {
    return [];
  }

  const out: ParsedIncomingMessage[] = [];

  for (const entry of body.entry) {
    const platformPageId = entry.id?.trim();
    if (!platformPageId || !Array.isArray(entry.messaging)) {
      continue;
    }

    for (const event of entry.messaging) {
      const msg = event.message;
      if (!msg || msg.is_echo) {
        continue;
      }
      const text = msg.text?.trim();
      const mid = msg.mid?.trim();
      const customerPsid = event.sender?.id?.trim();
      if (!text || !mid || !customerPsid) {
        continue;
      }

      const ts = event.timestamp ? new Date(event.timestamp) : new Date();
      out.push({
        platformPageId,
        customerPsid,
        text,
        metaMessageId: mid,
        timestamp: Number.isNaN(ts.getTime()) ? new Date() : ts,
      });
    }
  }

  return out;
}
