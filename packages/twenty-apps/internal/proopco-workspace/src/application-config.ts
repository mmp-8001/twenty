import { defineApplication } from 'twenty-sdk/define';

import { WORKSPACE_CUSTOM_APPLICATION_ROLE_UNIVERSAL_IDENTIFIER } from './constants';

// Each workspace's Custom application has its own identifier, so deploy.sh passes it in.
export default defineApplication({
  universalIdentifier: process.env.WORKSPACE_CUSTOM_APPLICATION_ID ?? '',
  displayName: 'Custom',
  description: 'Proopco member roles, kept in the workspace Custom application.',
  defaultRoleUniversalIdentifier: WORKSPACE_CUSTOM_APPLICATION_ROLE_UNIVERSAL_IDENTIFIER,
});
