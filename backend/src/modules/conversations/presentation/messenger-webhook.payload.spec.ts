import { parseIncomingMessages } from './messenger-webhook.payload';

describe('parseIncomingMessages', () => {
  it('extracts text messaging events', () => {
    const parsed = parseIncomingMessages({
      object: 'page',
      entry: [
        {
          id: 'page_1',
          messaging: [
            {
              sender: { id: 'psid_1' },
              timestamp: 1_700_000_000_000,
              message: { mid: 'm_1', text: 'Salam' },
            },
          ],
        },
      ],
    });
    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toMatchObject({
      platformPageId: 'page_1',
      customerPsid: 'psid_1',
      text: 'Salam',
      metaMessageId: 'm_1',
    });
  });

  it('ignores echoes and attachment-only events', () => {
    const parsed = parseIncomingMessages({
      object: 'page',
      entry: [
        {
          id: 'page_1',
          messaging: [
            {
              sender: { id: 'psid_1' },
              message: { mid: 'm_echo', text: 'hi', is_echo: true },
            },
            {
              sender: { id: 'psid_2' },
              message: { mid: 'm_att', attachments: [{ type: 'image' }] },
            },
          ],
        },
      ],
    });
    expect(parsed).toHaveLength(0);
  });
});
