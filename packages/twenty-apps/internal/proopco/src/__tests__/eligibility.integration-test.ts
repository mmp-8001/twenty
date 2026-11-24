import { randomUUID } from 'crypto';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { runSweeper } from 'src/logic-functions/platform-event-sweeper';
import { changeCampaignContacts } from 'src/logic-functions/utils/campaign-contacts.util';
import { createCampaign as createCampaignWithLinks } from 'src/logic-functions/utils/create-campaign.util';
import {
  endCampaignNow,
  runEligibilityRefresh,
} from 'src/logic-functions/utils/refresh-eligibility.util';
import {
  recomputeContactEligibility,
  loadEligibilityPlan,
} from 'src/logic-functions/utils/eligibility.util';
import {
  createRecord,
  listRecords,
  updateRecord,
} from 'src/logic-functions/utils/records.util';

import { assertInvariants } from './assert-invariants';
import {
  addAgentToCampaign,
  addContactToCampaign,
  createAgent,
  createCampaign,
  linkMemberToAgent,
  listMembers,
  softDelete,
} from './fixtures';

const client = new CoreApiClient();

// 2026-11-12 00:00 Tehran.
const DAY_ONE_MIDNIGHT = new Date('2026-11-11T20:30:00Z');
const DAY = 24 * 60 * 60 * 1000;

let memberId: string;
const created: { singular: string; id: string }[] = [];
const linkedMemberIds: string[] = [];

const track = async (singular: string, id: Promise<string> | string) => {
  const resolved = await id;

  created.push({ singular, id: resolved });

  return resolved;
};

const refresh = (now: Date) => runEligibilityRefresh(now, client);

const newPerson = (lifecycleStage = 'FREE') =>
  track(
    'Person',
    createRecord(client, 'Person', {
      name: { firstName: 'Test', lastName: randomUUID().slice(0, 8) },
      platformUserId: `u_${randomUUID()}`,
      lifecycleStage,
    }),
  );

// A contact put on the campaign list, the way the "Add to campaign" command does.
const newContact = async (campaignId: string, lifecycleStage = 'FREE') => {
  const personId = await newPerson(lifecycleStage);

  await track(
    'CampaignContact',
    addContactToCampaign(client, campaignId, personId),
  );

  return personId;
};

const eligibleMembersOf = async (personId: string) =>
  (
    await listRecords<{ eligibleMemberIds: string[] | null }>(
      client,
      'people',
      { id: { eq: personId } },
      { eligibleMemberIds: true },
    )
  )[0]?.eligibleMemberIds ?? [];

const readCampaign = async (campaignId: string) =>
  (
    await listRecords<{ status: string; endsAt: string | null }>(
      client,
      'campaigns',
      { id: { eq: campaignId } },
      { status: true, endsAt: true },
    )
  )[0];

// A campaign with one agent linked to the first member, started at the clock's day one.
const setUpCampaign = async (options: { startsAt?: string } = {}) => {
  const agentId = await track(
    'Agent',
    createAgent(client, `Agent ${randomUUID()}`),
  );

  await linkMemberToAgent(client, memberId, agentId);
  linkedMemberIds.push(memberId);

  const campaignId = await track(
    'Campaign',
    createCampaign(client, { startsAt: options.startsAt ?? '2026-11-12' }),
  );

  await track('CampaignAgent', addAgentToCampaign(client, campaignId, agentId));

  return { agentId, campaignId };
};

beforeAll(async () => {
  memberId = (await listMembers(client))[0].id;
});

afterEach(async () => {
  await assertInvariants(client);

  for (const id of linkedMemberIds.splice(0)) {
    await linkMemberToAgent(client, id, null);
  }

  for (const { singular, id } of created.splice(0).reverse()) {
    await softDelete(client, singular, id);
  }
});

describe('eligibility of Free contacts', () => {
  it('grants the members of a campaign agent for contacts on its list, and takes it back when the campaign ends', async () => {
    const { campaignId } = await setUpCampaign();
    const onList = await newContact(campaignId);
    const outside = await newPerson();

    const result = await refresh(DAY_ONE_MIDNIGHT);

    expect(result.campaignsChanged).toBe(1);
    expect(await eligibleMembersOf(onList)).toEqual([memberId]);
    expect(await eligibleMembersOf(outside)).toEqual([]);

    await endCampaignNow(
      client,
      campaignId,
      new Date(DAY_ONE_MIDNIGHT.getTime() + 2 * DAY),
    );
    await refresh(new Date(DAY_ONE_MIDNIGHT.getTime() + 2 * DAY));

    expect(await readCampaign(campaignId)).toMatchObject({
      status: 'ENDED',
      endsAt: '2026-11-13',
    });
    expect(await eligibleMembersOf(onList)).toEqual([]);
  });

  it('moves the campaign to Active exactly at Tehran midnight', async () => {
    const { campaignId } = await setUpCampaign();
    const contact = await newContact(campaignId);

    await refresh(new Date(DAY_ONE_MIDNIGHT.getTime() - 60_000));

    expect(await readCampaign(campaignId)).toMatchObject({
      status: 'SCHEDULED',
    });
    expect(await eligibleMembersOf(contact)).toEqual([]);

    await refresh(DAY_ONE_MIDNIGHT);

    expect(await readCampaign(campaignId)).toMatchObject({ status: 'ACTIVE' });
    expect(await eligibleMembersOf(contact)).toEqual([memberId]);
  });

  it('grants nothing through a frozen or inactive agent, or for a contact that is not Free', async () => {
    const { agentId, campaignId } = await setUpCampaign();
    const free = await newContact(campaignId);
    const inFollowUp = await newContact(campaignId, 'IN_FOLLOW_UP');

    await refresh(DAY_ONE_MIDNIGHT);

    expect(await eligibleMembersOf(free)).toEqual([memberId]);
    expect(await eligibleMembersOf(inFollowUp)).toEqual([]);

    await updateRecord(client, 'Agent', agentId, {
      frozenSince: DAY_ONE_MIDNIGHT.toISOString(),
    });
    await refresh(DAY_ONE_MIDNIGHT);

    expect(await eligibleMembersOf(free)).toEqual([]);

    await updateRecord(client, 'Agent', agentId, {
      frozenSince: null,
      isActive: false,
    });
    await refresh(DAY_ONE_MIDNIGHT);

    expect(await eligibleMembersOf(free)).toEqual([]);
  });

  it('clears eligibility per contact when its lifecycle moves on', async () => {
    const { campaignId } = await setUpCampaign();
    const contact = await newContact(campaignId);

    await refresh(DAY_ONE_MIDNIGHT);
    await updateRecord(client, 'Person', contact, {
      lifecycleStage: 'AWAITING_FIRST_CALL',
    });
    await recomputeContactEligibility(
      client,
      await loadEligibilityPlan(client),
      contact,
    );

    expect(await eligibleMembersOf(contact)).toEqual([]);
  });

  it('takes eligibility back when a contact is removed from the list', async () => {
    const { campaignId } = await setUpCampaign();
    const contact = await newPerson();

    // Untracked: the removal below deletes this link itself.
    await addContactToCampaign(client, campaignId, contact);

    await refresh(DAY_ONE_MIDNIGHT);
    expect(await eligibleMembersOf(contact)).toEqual([memberId]);

    await changeCampaignContacts(client, {
      campaignId,
      mode: 'REMOVE',
      personIds: [contact],
    });
    await refresh(DAY_ONE_MIDNIGHT);

    expect(await eligibleMembersOf(contact)).toEqual([]);
  });

  it('adds a selection once, by ids or by filter, and refuses an ended campaign', async () => {
    const { campaignId } = await setUpCampaign();
    const lastName = randomUUID().slice(0, 8);
    const personIds = [
      await track(
        'Person',
        createRecord(client, 'Person', {
          name: { firstName: 'A', lastName },
          platformUserId: `u_${randomUUID()}`,
        }),
      ),
      await track(
        'Person',
        createRecord(client, 'Person', {
          name: { firstName: 'B', lastName },
          platformUserId: `u_${randomUUID()}`,
        }),
      ),
    ];
    const listed = async () =>
      (
        await listRecords<{ id: string }>(
          client,
          'campaignContacts',
          { campaignId: { eq: campaignId } },
          {},
        )
      ).map(({ id }) => id);

    expect(
      await changeCampaignContacts(client, {
        campaignId,
        mode: 'ADD',
        personIds: [personIds[0]],
      }),
    ).toEqual({
      changed: 1,
      selected: 1,
    });
    expect(
      await changeCampaignContacts(client, {
        campaignId,
        mode: 'ADD',
        filter: { name: { lastName: { eq: lastName } } },
      }),
    ).toEqual({ changed: 1, selected: 2 });

    const linkIds = await listed();

    created.push(...linkIds.map((id) => ({ singular: 'CampaignContact', id })));
    expect(linkIds).toHaveLength(2);

    await endCampaignNow(
      client,
      campaignId,
      new Date(DAY_ONE_MIDNIGHT.getTime() + 2 * DAY),
    );
    await expect(
      changeCampaignContacts(client, { campaignId, mode: 'ADD', personIds }),
    ).rejects.toMatchObject({
      code: 'INVALID_STATUS',
    });
  });

  it('creates a campaign with its agents and a status from its dates, and refuses an inactive agent', async () => {
    const agentId = await track(
      'Agent',
      createAgent(client, `Agent ${randomUUID()}`),
    );
    const { campaignId } = await createCampaignWithLinks(
      client,
      {
        name: `test ${randomUUID()}`,
        startsAt: '2026-11-12',
        endsAt: '',
        cooldownDays: 7,
        agentIds: [agentId],
        codeIds: [],
      },
      DAY_ONE_MIDNIGHT,
    );

    created.push({ singular: 'Campaign', id: campaignId });

    const links = await listRecords<{ id: string; agentId: string }>(
      client,
      'campaignAgents',
      { campaignId: { eq: campaignId } },
      { agentId: true },
    );

    created.push(...links.map(({ id }) => ({ singular: 'CampaignAgent', id })));
    expect(links.map((link) => link.agentId)).toEqual([agentId]);
    expect(await readCampaign(campaignId)).toMatchObject({
      status: 'ACTIVE',
      endsAt: null,
    });

    await updateRecord(client, 'Agent', agentId, { isActive: false });
    await expect(
      createCampaignWithLinks(
        client,
        {
          name: `test ${randomUUID()}`,
          startsAt: '2026-11-12',
          cooldownDays: 0,
          agentIds: [agentId],
        },
        DAY_ONE_MIDNIGHT,
      ),
    ).rejects.toMatchObject({ code: 'NOT_ALLOWED' });
  });

  it('leaves a newly upserted contact off every list until someone adds it', async () => {
    const country = `ZF-${randomUUID()}`;
    const platformUserId = `u_${randomUUID()}`;
    const eventId = randomUUID();

    await setUpCampaign();
    await refresh(DAY_ONE_MIDNIGHT);

    const event = {
      eventId,
      type: 'contact.upserted',
      schemaVersion: '1.0',
      occurredAt: '2026-11-14T06:30:00.000Z',
      data: {
        platformUserId,
        updatedAt: '2026-11-14T06:30:00.000Z',
        firstName: 'Ali',
        lastName: 'Rezaei',
        phone: null,
        email: null,
        signupAt: null,
        hasPhone: false,
        country,
        registrationSource: null,
        kycStatus: null,
        birthDate: null,
        activeAccountCount: 0,
        purchaseCount: 0,
        lastPurchaseAt: null,
        totalPaidUsdt: '0.00',
        currentStage: null,
        lastChallengeFailedAt: null,
        failedChallengeCount: 0,
        hasProfitWithdrawal: false,
        isReferred: false,
      },
    };
    await track(
      'PlatformEventInbox',
      createRecord(client, 'PlatformEventInbox', {
        eventId,
        eventType: event.type,
        platformUserId,
        occurredAt: event.occurredAt,
        payload: event,
        status: 'RECEIVED',
      }),
    );

    await runSweeper(new Date(), client);

    const [person] = await listRecords<{
      eligibleMemberIds: string[] | null;
      lifecycleStage: string;
    }>(
      client,
      'people',
      { platformUserId: { eq: platformUserId } },
      { eligibleMemberIds: true, lifecycleStage: true },
    );

    created.push({
      singular: 'Person',
      id: (person as unknown as { id: string }).id,
    });
    expect(person.lifecycleStage).toBe('FREE');
    expect(person.eligibleMemberIds ?? []).toEqual([]);
  });
});
