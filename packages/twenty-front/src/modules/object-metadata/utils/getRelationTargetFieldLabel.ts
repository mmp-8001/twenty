import { t } from '@lingui/core/macro';

import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';

export const getRelationTargetFieldLabel = ({
  sourceFieldMetadataItem,
  relationTargetFieldMetadataItem,
}: {
  sourceFieldMetadataItem: Pick<FieldMetadataItem, 'label'>;
  relationTargetFieldMetadataItem: Pick<FieldMetadataItem, 'label'>;
}) =>
  t`${sourceFieldMetadataItem.label} → ${relationTargetFieldMetadataItem.label}`;
