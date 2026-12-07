import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  AWAITING_PAYMENT_VIEW_UNIVERSAL_IDENTIFIER,
  CAMPAIGNS_VIEW_UNIVERSAL_IDENTIFIER,
  FROZEN_AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  MONTHLY_INCOMES_VIEW_UNIVERSAL_IDENTIFIER,
  REASONS_VIEW_UNIVERSAL_IDENTIFIER,
  SETTINGS_VIEW_UNIVERSAL_IDENTIFIER,
  AGENT_ROLE_UNIVERSAL_IDENTIFIER,
  CALLS_VIEW_UNIVERSAL_IDENTIFIER,
  CONTACT_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  DEACTIVATED_ROLE_UNIVERSAL_IDENTIFIER,
  DISCOUNT_CODES_VIEW_UNIVERSAL_IDENTIFIER,
  FAILED_PLATFORM_EVENTS_VIEW_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  MY_CUSTOMERS_VIEW_UNIVERSAL_IDENTIFIER,
  MY_FOLLOW_UPS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  MY_HISTORY_VIEW_UNIVERSAL_IDENTIFIER,
  MY_REBUY_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { MEMBER_ROLE_UNIVERSAL_IDENTIFIER } from 'twenty-shared/constants';
import {
  type ConditionalEvaluationNode,
  evaluateConditionalEvaluationNode,
} from 'twenty-shared/conditional-evaluation';

import { metadataRequest } from './metadata-request';

const REPORT = [REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER];
const AGENT = [
  ...REPORT,
  MY_FOLLOW_UPS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  CONTACT_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  MY_REBUY_LIST_VIEW_UNIVERSAL_IDENTIFIER,
  MY_CUSTOMERS_VIEW_UNIVERSAL_IDENTIFIER,
  MY_HISTORY_VIEW_UNIVERSAL_IDENTIFIER,
];
const MANAGEMENT = [
  ...REPORT,
  CAMPAIGNS_VIEW_UNIVERSAL_IDENTIFIER,
  AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  FROZEN_AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  MONTHLY_INCOMES_VIEW_UNIVERSAL_IDENTIFIER,
  AWAITING_PAYMENT_VIEW_UNIVERSAL_IDENTIFIER,
];
const SUPERVISOR = [
  ...MANAGEMENT,
  OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
];
const FULL_ADMIN = [
  ...MANAGEMENT,
  DISCOUNT_CODES_VIEW_UNIVERSAL_IDENTIFIER,
  SETTINGS_VIEW_UNIVERSAL_IDENTIFIER,
  REASONS_VIEW_UNIVERSAL_IDENTIFIER,
];
const ADMIN = [
  ...FULL_ADMIN,
  FAILED_PLATFORM_EVENTS_VIEW_UNIVERSAL_IDENTIFIER,
  CALLS_VIEW_UNIVERSAL_IDENTIFIER,
];

const APP_LABELS = new Set([...AGENT, ...SUPERVISOR, ...ADMIN]);

type SidebarItem = {
  label: string;
  conditionalAvailability: ConditionalEvaluationNode | null;
};

let appSidebarItems: SidebarItem[] = [];

// The server returns every item; the front hides those whose rule fails for the caller's role.
const sidebarAs = (roleUniversalIdentifier: string) =>
  appSidebarItems
    .filter(({ conditionalAvailability }) =>
      evaluateConditionalEvaluationNode({
        node: conditionalAvailability,
        context: {
          currentRole: { universalIdentifier: roleUniversalIdentifier },
        },
      }),
    )
    .map(({ label }) => label)
    .sort();

beforeAll(async () => {
  const { getViews, getPageLayouts } = await new MetadataApiClient().query({
    getViews: { id: true, universalIdentifier: true },
    getPageLayouts: { id: true, universalIdentifier: true },
  });
  const universalIdentifierById = new Map(
    [...getViews, ...getPageLayouts].map(({ id, universalIdentifier }) => [
      id,
      universalIdentifier as string,
    ]),
  );
  const { navigationMenuItems } = await metadataRequest<{
    navigationMenuItems: {
      viewId: string | null;
      pageLayoutId: string | null;
      conditionalAvailability: ConditionalEvaluationNode | null;
    }[];
  }>('{ navigationMenuItems { viewId pageLayoutId conditionalAvailability } }');

  appSidebarItems = navigationMenuItems
    .map(({ viewId, pageLayoutId, conditionalAvailability }) => ({
      label: universalIdentifierById.get(viewId ?? pageLayoutId ?? '') ?? '',
      conditionalAvailability,
    }))
    .filter(({ label }) => APP_LABELS.has(label));
});

describe('sidebar by role', () => {
  it('applies the rules, since the front only reads them with the feature flag on', async () => {
    const { currentUser } = await metadataRequest<{
      currentUser: {
        currentWorkspace: { featureFlags: { key: string; value: boolean }[] };
      };
    }>('{ currentUser { currentWorkspace { featureFlags { key value } } } }');

    expect(
      currentUser.currentWorkspace.featureFlags.find(
        ({ key }) => key === 'IS_WIDGET_CONDITIONAL_AVAILABILITY_ENABLED',
      )?.value,
    ).toBe(true);
  });

  it.each([
    ['Agent', AGENT_ROLE_UNIVERSAL_IDENTIFIER, AGENT],
    ['Supervisor', SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER, SUPERVISOR],
    ['Full Admin', FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER, FULL_ADMIN],
    ['Admin', ADMIN_ROLE_UNIVERSAL_IDENTIFIER, ADMIN],
    ['Member', MEMBER_ROLE_UNIVERSAL_IDENTIFIER, []],
    ['Deactivated', DEACTIVATED_ROLE_UNIVERSAL_IDENTIFIER, []],
  ])(
    'shows the %s their items only',
    (_name, roleUniversalIdentifier, expected) => {
      expect(sidebarAs(roleUniversalIdentifier)).toEqual([...expected].sort());
    },
  );
});
