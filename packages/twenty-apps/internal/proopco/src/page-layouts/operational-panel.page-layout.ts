import {
  definePageLayout,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

import {
  CONTACT_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  MY_CUSTOMERS_VIEW_UNIVERSAL_IDENTIFIER,
  MY_FOLLOW_UPS_VIEW_UNIVERSAL_IDENTIFIER,
  MY_HISTORY_VIEW_UNIVERSAL_IDENTIFIER,
  MY_REBUY_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { recordTableTab } from 'src/page-layouts/utils/record-table-tab.util';

const { person, opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default definePageLayout({
  universalIdentifier: OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  name: 'My operational panel',
  type: 'STANDALONE_PAGE',
  tabs: [
    recordTableTab({
      tabUniversalIdentifier: 'c52dca92-8967-40a2-8017-90bc25587062',
      widgetUniversalIdentifier: '6d335e02-bdd2-45a8-b861-f0201cc08290',
      title: 'My follow-ups',
      position: 0,
      icon: 'IconPhoneCall',
      objectUniversalIdentifier: person.universalIdentifier,
      viewUniversalIdentifier: MY_FOLLOW_UPS_VIEW_UNIVERSAL_IDENTIFIER,
    }),
    recordTableTab({
      tabUniversalIdentifier: 'e7216d5f-219e-4978-a671-50830efdd391',
      widgetUniversalIdentifier: '47c1fc33-ff25-4c89-b49c-54cec99945f5',
      title: 'Contact list',
      position: 1,
      icon: 'IconAddressBook',
      objectUniversalIdentifier: person.universalIdentifier,
      viewUniversalIdentifier: CONTACT_LIST_VIEW_UNIVERSAL_IDENTIFIER,
    }),
    recordTableTab({
      tabUniversalIdentifier: 'a7a42080-4246-4450-a5a8-aada68bf7dde',
      widgetUniversalIdentifier: '91e2d446-6bad-4d1a-9e43-eb2d80f07a16',
      title: 'My rebuy list',
      position: 2,
      icon: 'IconRepeat',
      objectUniversalIdentifier: person.universalIdentifier,
      viewUniversalIdentifier: MY_REBUY_LIST_VIEW_UNIVERSAL_IDENTIFIER,
    }),
    recordTableTab({
      tabUniversalIdentifier: 'fe2ea7e9-9228-4371-9fce-0dccb5c1dc54',
      widgetUniversalIdentifier: '80cb6fa2-6748-4a22-b4d2-e74e4fca3662',
      title: 'My customers',
      position: 3,
      icon: 'IconTrophy',
      objectUniversalIdentifier: person.universalIdentifier,
      viewUniversalIdentifier: MY_CUSTOMERS_VIEW_UNIVERSAL_IDENTIFIER,
    }),
    recordTableTab({
      tabUniversalIdentifier: '709d7b6b-84ce-42d4-964e-426ef8a0affc',
      widgetUniversalIdentifier: 'f05845be-c297-4910-a211-f934fa3671fc',
      title: 'My history',
      position: 4,
      icon: 'IconHistory',
      objectUniversalIdentifier: opportunity.universalIdentifier,
      viewUniversalIdentifier: MY_HISTORY_VIEW_UNIVERSAL_IDENTIFIER,
    }),
  ],
});
