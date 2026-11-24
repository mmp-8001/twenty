import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import {
  CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  PERSON_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER,
} from 'src/fields/campaign-contact-contact.field';
import { CAMPAIGN_CONTACT_CAMPAIGN_FIELD_UNIVERSAL_IDENTIFIER } from 'src/fields/campaign-contact-campaign.field';

export default defineField({
  universalIdentifier: PERSON_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'campaignContacts',
  label: 'Campaigns',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
    junctionTargetFieldUniversalIdentifier: CAMPAIGN_CONTACT_CAMPAIGN_FIELD_UNIVERSAL_IDENTIFIER,
  },
});
