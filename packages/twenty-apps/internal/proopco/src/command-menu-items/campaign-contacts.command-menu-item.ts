import {
  defineCommandMenuItem,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  targetObjectReadPermissions,
} from 'twenty-sdk/define';

import {
  CAMPAIGN_CONTACTS_COMMAND_UNIVERSAL_IDENTIFIER,
  CAMPAIGN_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

// Agents cannot read the Audit log, so that permission hides staff commands from them; the server still checks the role.
export default defineCommandMenuItem({
  universalIdentifier: CAMPAIGN_CONTACTS_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Add to or remove from campaign',
  shortLabel: 'Campaign',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  frontComponentUniversalIdentifier:
    CAMPAIGN_CONTACTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  conditionalAvailabilityExpression: targetObjectReadPermissions.auditLog,
});
