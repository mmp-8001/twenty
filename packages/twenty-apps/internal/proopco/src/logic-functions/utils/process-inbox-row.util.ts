
import {
  MAX_ATTEMPTS,
  type PlatformEventType,
} from 'src/constants/platform-events.constant';
import { upsertContact } from 'src/logic-functions/utils/contact-upserted.util';
import { processAccountLastLost } from 'src/logic-functions/utils/process-last-lost.util';
import { processPurchase } from 'src/logic-functions/utils/process-purchase.util';
import { type PlatformEvent } from 'src/logic-functions/utils/parse-platform-envelope.util';
import { isRateLimitError } from 'src/logic-functions/utils/rate-limit-error.util';
import {
  countRecords,
  updateRecord,
  updateRecordsWhere,
  type RecordsClient,
} from 'src/logic-functions/utils/records.util';

export type InboxRow = {
  id: string;
  attempts: number;
  payload: PlatformEvent;
};

export type EventOutcome = 'processed' | 'waiting' | 'needsReview';

// Waiting rows are not polled: the contact's own upsert puts them back in the queue.
const requeueWaitingEvents = (client: RecordsClient, platformUserId: unknown) =>
  updateRecordsWhere(
    client,
    'PlatformEventInboxes',
    { and: [{ status: { eq: 'WAITING_FOR_CONTACT' } }, { platformUserId: { eq: platformUserId } }] },
    { status: 'RECEIVED' },
  );

type EventHandler = (client: RecordsClient, event: PlatformEvent, now: Date) => Promise<EventOutcome>;

// Types without a handler stay Received; the sweeper skips them.
const EVENT_HANDLERS: Partial<Record<PlatformEventType, EventHandler>> = {
  'contact.upserted': async (client, event) => {
    await upsertContact(client, event);
    await requeueWaitingEvents(client, event.data.platformUserId);

    return 'processed';
  },
  'purchase.settled': processPurchase,
  'account.last_lost': processAccountLastLost,
};

export const HANDLED_EVENT_TYPES = Object.keys(EVENT_HANDLERS);

export const processInboxRow = async (
  client: RecordsClient,
  row: InboxRow,
  now: Date,
): Promise<void> => {
  const handler = EVENT_HANDLERS[row.payload.type];

  if (!handler) {
    return;
  }

  try {
    const outcome = await handler(client, row.payload, now);

    await updateRecord(
      client,
      'PlatformEventInbox',
      row.id,
      outcome === 'waiting'
        ? { status: 'WAITING_FOR_CONTACT' }
        : {
            status: 'PROCESSED',
            attempts: row.attempts + 1,
            processedAt: now.toISOString(),
            lastError: null,
            needsReview: outcome === 'needsReview',
          },
    );

    // The contact may have landed, and requeued nothing, between the handler's lookup and the write above.
    if (
      outcome === 'waiting' &&
      (await countRecords(client, 'people', { platformUserId: { eq: row.payload.data.platformUserId } })) > 0
    ) {
      await updateRecord(client, 'PlatformEventInbox', row.id, { status: 'RECEIVED' });
    }
  } catch (error) {
    // Rate limiting is the API's backpressure, not a bad event: retry without spending an attempt.
    const attempts = isRateLimitError(error) ? row.attempts : row.attempts + 1;

    await updateRecord(client, 'PlatformEventInbox', row.id, {
      status: 'FAILED',
      attempts,
      lastError: (error instanceof Error ? error.message : String(error)).slice(0, 500),
      needsReview: attempts >= MAX_ATTEMPTS,
    });
  }
};
