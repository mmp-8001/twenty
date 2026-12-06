import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  CAMPAIGN_CONTACT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'campaignContact',
  namePlural: 'campaignContacts',
  labelSingular: 'Campaign contact',
  labelPlural: 'Campaign contacts',
  description: 'Puts a contact on a campaign list, added from the People page',
  icon: 'IconUserPlus',
  labelIdentifierFieldMetadataUniversalIdentifier:
    CAMPAIGN_CONTACT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: CAMPAIGN_CONTACT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      defaultValue: "''",
    },
  ],
});
