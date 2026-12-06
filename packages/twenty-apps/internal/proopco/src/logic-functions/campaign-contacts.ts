import { defineLogicFunction, type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';

import { CAMPAIGN_CONTACTS_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import {
  changeCampaignContacts,
  type CampaignContactsInput,
} from 'src/logic-functions/utils/campaign-contacts.util';
import { resolveStaffCaller } from 'src/logic-functions/utils/code-caller.util';
import { withRefusals } from 'src/logic-functions/utils/refusal.util';

export const handleCampaignContacts = async (
  routePayload: RoutePayload<unknown>,
) =>
  withRefusals(async () => {
    const { context } = await resolveStaffCaller(routePayload);

    return new Response(
      await changeCampaignContacts(
        context.client,
        (routePayload.body ?? {}) as CampaignContactsInput,
      ),
    );
  });

export default defineLogicFunction({
  universalIdentifier: CAMPAIGN_CONTACTS_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'campaign-contacts',
  description:
    'Supervisor or Full Admin: adds the selected contacts to a campaign list, or removes them.',
  timeoutSeconds: 600,
  handler: handleCampaignContacts,
  httpRouteTriggerSettings: {
    path: '/campaigns/contacts',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
