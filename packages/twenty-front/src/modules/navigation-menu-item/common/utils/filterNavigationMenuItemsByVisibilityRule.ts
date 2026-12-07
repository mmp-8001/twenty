import { type ConditionalAvailabilityCurrentUserContext } from '@/conditional-availability/conditional-availability-user-context/types/ConditionalAvailabilityCurrentUserContext';
import {
  type ConditionalEvaluationDevice,
  type ConditionalEvaluationNode,
  evaluateConditionalEvaluationNode,
} from 'twenty-shared/conditional-evaluation';
import { FeatureFlagKey } from '~/generated-metadata/graphql';

// shortcut: fork-only until upstream ships the sidebar half of #32500, then delete this and its call site.
export const filterNavigationMenuItemsByVisibilityRule = <
  TNavigationMenuItem extends {
    conditionalAvailability?: ConditionalEvaluationNode | null;
  },
>({
  navigationMenuItems,
  context,
}: {
  navigationMenuItems: TNavigationMenuItem[];
  context: ConditionalAvailabilityCurrentUserContext & {
    device: ConditionalEvaluationDevice;
  };
}): TNavigationMenuItem[] => {
  if (
    context.featureFlags[
      FeatureFlagKey.IS_WIDGET_CONDITIONAL_AVAILABILITY_ENABLED
    ] !== true
  ) {
    return navigationMenuItems;
  }

  return navigationMenuItems.filter((navigationMenuItem) =>
    evaluateConditionalEvaluationNode({
      node: navigationMenuItem.conditionalAvailability,
      context,
    }),
  );
};
