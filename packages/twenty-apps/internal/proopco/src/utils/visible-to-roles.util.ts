import { type ConditionalEvaluationNode } from 'twenty-sdk/define';

export const visibleToRoles = (
  roleUniversalIdentifiers: string[],
): ConditionalEvaluationNode => ({
  type: 'GROUP',
  logicalOperator: 'OR',
  children: roleUniversalIdentifiers.map((roleUniversalIdentifier) => ({
    type: 'COMPARISON',
    operator: 'EQUAL',
    left: { type: 'VARIABLE', path: 'currentRole.universalIdentifier' },
    right: { type: 'LITERAL', value: roleUniversalIdentifier },
  })),
});
