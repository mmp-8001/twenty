import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { CREATE_CAMPAIGN_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { resolveStaffCaller } from 'src/logic-functions/utils/code-caller.util';
import {
  createCampaign,
  type CreateCampaignInput,
} from 'src/logic-functions/utils/create-campaign.util';
import { withRefusals } from 'src/logic-functions/utils/refusal.util';

export const handleCreateCampaign = async (
  routePayload: RoutePayload<unknown>,
) =>
  withRefusals(async () => {
    const { context } = await resolveStaffCaller(routePayload);

    return new Response(
      await createCampaign(
        context.client,
        (routePayload.body ?? {}) as CreateCampaignInput,
        new Date(),
      ),
    );
  });

export default defineLogicFunction({
  universalIdentifier: CREATE_CAMPAIGN_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'create-campaign',
  description:
    'Supervisor or Full Admin: creates a campaign with its agents and codes.',
  timeoutSeconds: 60,
  handler: handleCreateCampaign,
  httpRouteTriggerSettings: {
    path: '/campaigns/create',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
