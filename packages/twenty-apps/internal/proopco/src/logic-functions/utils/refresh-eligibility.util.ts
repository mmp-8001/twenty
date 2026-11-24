import { isDefined } from 'twenty-sdk/utils';

import {
  loadEligibilityPlan,
  recomputeAllEligibility,
} from 'src/logic-functions/utils/eligibility.util';
import {
  listRecords,
  updateRecord,
  type RecordsClient,
} from 'src/logic-functions/utils/records.util';
import {
  computeCampaignStatus,
  yesterdayInTehran,
} from 'src/utils/campaign-status.util';

type CampaignRow = { startsAt: string; endsAt: string | null; status: string };

export const refreshCampaignStatuses = async (
  client: RecordsClient,
  now: Date,
): Promise<number> => {
  const campaigns = await listRecords<CampaignRow & { id: string }>(
    client,
    'campaigns',
    {},
    { startsAt: true, endsAt: true, status: true },
  );
  let changed = 0;

  for (const campaign of campaigns) {
    const status = computeCampaignStatus(campaign, now);

    if (status !== campaign.status) {
      await updateRecord(client, 'Campaign', campaign.id, { status });
      changed += 1;
    }
  }

  return changed;
};

export const runEligibilityRefresh = async (now: Date, client: RecordsClient) => {
  const campaignsChanged = await refreshCampaignStatuses(client, now);
  const plan = await loadEligibilityPlan(client);
  const contactsChanged = await recomputeAllEligibility(client, plan);

  return { campaignsChanged, contactsChanged };
};

export const endCampaignNow = async (
  client: RecordsClient,
  campaignId: string,
  now: Date,
): Promise<void> => {
  const [campaign] = await listRecords<CampaignRow>(
    client,
    'campaigns',
    { id: { eq: campaignId } },
    { startsAt: true, endsAt: true, status: true },
    1,
  );

  if (!isDefined(campaign)) {
    throw new Error('Campaign not found');
  }

  const endsAt = yesterdayInTehran(now);

  await updateRecord(client, 'Campaign', campaignId, {
    endsAt,
    status: computeCampaignStatus({ ...campaign, endsAt }, now),
  });
};
