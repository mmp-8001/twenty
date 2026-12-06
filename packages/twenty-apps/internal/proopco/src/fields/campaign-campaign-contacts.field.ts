import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import {
  CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
  CAMPAIGN_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import {
  CAMPAIGN_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER,
  CAMPAIGN_CONTACT_CAMPAIGN_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/fields/campaign-contact-campaign.field';
import { CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER } from 'src/fields/campaign-contact-contact.field';

export default defineField({
  universalIdentifier: CAMPAIGN_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: CAMPAIGN_OBJECT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'campaignContacts',
  label: 'Contacts',
  icon: 'IconUsers',
  relationTargetObjectMetadataUniversalIdentifier:
    CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    CAMPAIGN_CONTACT_CAMPAIGN_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
    junctionTargetFieldUniversalIdentifier: CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  },
});
