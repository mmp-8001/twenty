import { EMPTY_CONDITIONAL_AVAILABILITY_CURRENT_USER_CONTEXT } from '@/conditional-availability/conditional-availability-user-context/constants/EmptyConditionalAvailabilityCurrentUserContext';
import { filterNavigationMenuItemsByVisibilityRule } from '@/navigation-menu-item/common/utils/filterNavigationMenuItemsByVisibilityRule';
import { type ConditionalEvaluationNode } from 'twenty-shared/conditional-evaluation';
import { FeatureFlagKey } from '~/generated-metadata/graphql';

const AGENT_ONLY: ConditionalEvaluationNode = {
  type: 'COMPARISON',
  operator: 'EQUAL',
  left: { type: 'VARIABLE', path: 'currentRole.universalIdentifier' },
  right: { type: 'LITERAL', value: 'agent-role' },
};

const NAVIGATION_MENU_ITEMS = [
  { id: 'everyone', conditionalAvailability: null },
  { id: 'agents', conditionalAvailability: AGENT_ONLY },
];

const buildContext = ({
  roleUniversalIdentifier,
  isFeatureFlagEnabled,
}: {
  roleUniversalIdentifier: string;
  isFeatureFlagEnabled: boolean;
}) => ({
  ...EMPTY_CONDITIONAL_AVAILABILITY_CURRENT_USER_CONTEXT,
  device: 'DESKTOP' as const,
  featureFlags: {
    [FeatureFlagKey.IS_WIDGET_CONDITIONAL_AVAILABILITY_ENABLED]:
      isFeatureFlagEnabled,
  },
  currentRole: {
    ...EMPTY_CONDITIONAL_AVAILABILITY_CURRENT_USER_CONTEXT.currentRole,
    universalIdentifier: roleUniversalIdentifier,
  },
});

const getVisibleIds = (context: ReturnType<typeof buildContext>) =>
  filterNavigationMenuItemsByVisibilityRule({
    navigationMenuItems: NAVIGATION_MENU_ITEMS,
    context,
  }).map(({ id }) => id);

describe('filterNavigationMenuItemsByVisibilityRule', () => {
  it('should show a role-limited item to that role', () => {
    expect(
      getVisibleIds(
        buildContext({
          roleUniversalIdentifier: 'agent-role',
          isFeatureFlagEnabled: true,
        }),
      ),
    ).toEqual(['everyone', 'agents']);
  });

  it('should hide a role-limited item from other roles', () => {
    expect(
      getVisibleIds(
        buildContext({
          roleUniversalIdentifier: 'member-role',
          isFeatureFlagEnabled: true,
        }),
      ),
    ).toEqual(['everyone']);
  });

  it('should show every item when the feature flag is off', () => {
    expect(
      getVisibleIds(
        buildContext({
          roleUniversalIdentifier: 'member-role',
          isFeatureFlagEnabled: false,
        }),
      ),
    ).toEqual(['everyone', 'agents']);
  });
});
