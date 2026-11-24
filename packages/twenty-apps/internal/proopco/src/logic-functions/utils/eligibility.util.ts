import { isDefined } from 'twenty-sdk/utils';

import {
  listRecords,
  updateRecordsWhere,
  type RecordsClient,
} from 'src/logic-functions/utils/records.util';

const WRITE_BATCH_SIZE = 100;

type Connection<TNode> = { edges?: { node?: TNode }[] };
type ContactLink = { campaignId: string; contactId: string | null };
type AgentLink = { campaignId: string; agentId: string | null };
type AgentRow = {
  isActive?: boolean;
  frozenSince?: string | null;
  members?: Connection<{ id: string }>;
};

// One entry per Active campaign that can grant eligibility: the members it grants to, and the contacts on its list.
export type EligibilityPlan = {
  campaignId: string;
  startsAt: string;
  createdAt: string;
  memberIds: string[];
  contactIds: string[];
}[];

const nodesOf = <TNode>(connection?: Connection<TNode>) =>
  (connection?.edges ?? []).map(({ node }) => node).filter(isDefined);

export const loadEligibilityPlan = async (
  client: RecordsClient,
): Promise<EligibilityPlan> => {
  const campaigns = await listRecords<{ id: string; startsAt: string; createdAt: string }>(
    client,
    'campaigns',
    { status: { eq: 'ACTIVE' } },
    { startsAt: true, createdAt: true },
  );

  if (campaigns.length === 0) {
    return [];
  }

  const campaignFilter = { campaignId: { in: campaigns.map(({ id }) => id) } };
  // Two queries: the API refuses a one-to-many nested in another one-to-many.
  const contactLinks = await listRecords<ContactLink>(client, 'campaignContacts', campaignFilter, {
    campaignId: true,
    contactId: true,
  });
  const agentLinks = await listRecords<AgentLink>(client, 'campaignAgents', campaignFilter, {
    campaignId: true,
    agentId: true,
  });
  // Members are read from the Agent root: nested under the junction they come back empty.
  const agentById = new Map(
    (
      await listRecords<AgentRow & { id: string }>(
        client,
        'agents',
        { id: { in: agentLinks.map(({ agentId }) => agentId).filter(isDefined) } },
        { isActive: true, frozenSince: true, members: { edges: { node: { id: true } } } },
      )
    ).map((agent) => [agent.id, agent]),
  );
  const plan: EligibilityPlan = [];

  for (const { id: campaignId, startsAt, createdAt } of campaigns) {
    const memberIds = agentLinks
      .filter((link) => link.campaignId === campaignId)
      .map(({ agentId }) => (isDefined(agentId) ? agentById.get(agentId) : undefined))
      .filter((agent) => isDefined(agent) && agent.isActive && !isDefined(agent.frozenSince))
      .flatMap((agent) => nodesOf(agent?.members).map(({ id }) => id));
    const contactIds = [
      ...new Set(
        contactLinks
          .filter((link) => link.campaignId === campaignId)
          .map(({ contactId }) => contactId)
          .filter(isDefined),
      ),
    ];

    if (memberIds.length > 0 && contactIds.length > 0) {
      plan.push({ campaignId, startsAt, createdAt, memberIds, contactIds });
    }
  }

  return plan;
};

const sameMembers = (left: string[], right: string[]) =>
  left.length === right.length && left.every((id, index) => id === right[index]);

const uniqueSorted = (ids: Iterable<string>) => [...new Set(ids)].sort();

const writeEligibility = async (
  client: RecordsClient,
  idsByMembers: Map<string, { memberIds: string[]; personIds: string[] }>,
) => {
  for (const { memberIds, personIds } of idsByMembers.values()) {
    for (let start = 0; start < personIds.length; start += WRITE_BATCH_SIZE) {
      await updateRecordsWhere(
        client,
        'People',
        { id: { in: personIds.slice(start, start + WRITE_BATCH_SIZE) } },
        { eligibleMemberIds: memberIds },
      );
    }
  }
};

type EligibilityRow = { id: string; eligibleMemberIds: string[] | null };

// Full pass: members come only from Free contacts on the list of an Active campaign.
export const recomputeAllEligibility = async (
  client: RecordsClient,
  plan: EligibilityPlan,
): Promise<number> => {
  const desired = new Map<string, Set<string>>();

  for (const { memberIds, contactIds } of plan) {
    for (let start = 0; start < contactIds.length; start += WRITE_BATCH_SIZE) {
      const matches = await listRecords<{ id: string }>(
        client,
        'people',
        {
          and: [
            { id: { in: contactIds.slice(start, start + WRITE_BATCH_SIZE) } },
            { lifecycleStage: { eq: 'FREE' } },
          ],
        },
        {},
      );

      for (const { id } of matches) {
        const members = desired.get(id) ?? new Set<string>();

        memberIds.forEach((memberId) => members.add(memberId));
        desired.set(id, members);
      }
    }
  }

  const holders = await listRecords<EligibilityRow>(
    client,
    'people',
    { eligibleMemberIds: { isEmptyArray: false } },
    { eligibleMemberIds: true },
  );
  const currentById = new Map(
    holders.map(({ id, eligibleMemberIds }) => [id, uniqueSorted(eligibleMemberIds ?? [])]),
  );
  const changes = new Map<string, { memberIds: string[]; personIds: string[] }>();
  const queue = (personId: string, memberIds: string[]) => {
    const key = memberIds.join(',');
    const entry = changes.get(key) ?? { memberIds, personIds: [] };

    entry.personIds.push(personId);
    changes.set(key, entry);
  };
  let changed = 0;

  for (const [personId, members] of desired) {
    const memberIds = uniqueSorted(members);

    if (!sameMembers(currentById.get(personId) ?? [], memberIds)) {
      queue(personId, memberIds);
      changed += 1;
    }
  }

  for (const personId of currentById.keys()) {
    if (!desired.has(personId)) {
      queue(personId, []);
      changed += 1;
    }
  }

  await writeEligibility(client, changes);

  return changed;
};

export const recomputeContactEligibility = async (
  client: RecordsClient,
  plan: EligibilityPlan,
  personId: string,
): Promise<void> => {
  const [person] = await listRecords<{
    lifecycleStage: string | null;
    eligibleMemberIds: string[] | null;
  }>(client, 'people', { id: { eq: personId } }, { lifecycleStage: true, eligibleMemberIds: true }, 1);

  if (!isDefined(person)) {
    return;
  }

  const members = new Set<string>();

  if (person.lifecycleStage === 'FREE') {
    for (const { memberIds, contactIds } of plan) {
      if (contactIds.includes(personId)) {
        memberIds.forEach((memberId) => members.add(memberId));
      }
    }
  }

  const memberIds = uniqueSorted(members);

  if (!sameMembers(uniqueSorted(person.eligibleMemberIds ?? []), memberIds)) {
    await updateRecordsWhere(client, 'People', { id: { eq: personId } }, { eligibleMemberIds: memberIds });
  }
};
