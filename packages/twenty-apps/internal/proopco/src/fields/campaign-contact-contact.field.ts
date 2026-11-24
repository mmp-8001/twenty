import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import { CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export const CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER =
  '419e1577-8234-4c4f-90c3-0cf5e9f60a7c';
export const PERSON_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER =
  'c2829b56-3b5e-4c53-8a55-23d3a3c2b108';

export default defineField({
  universalIdentifier: CAMPAIGN_CONTACT_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: CAMPAIGN_CONTACT_OBJECT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'contact',
  label: 'Contact',
  icon: 'IconUser',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier:
    PERSON_CAMPAIGN_CONTACTS_FIELD_UNIVERSAL_IDENTIFIER,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'contactId',
  },
});
