import { PageLayoutTabLayoutMode } from 'twenty-sdk/define';

type RecordTableTabInput = {
  tabUniversalIdentifier: string;
  widgetUniversalIdentifier: string;
  title: string;
  position: number;
  icon: string;
  objectUniversalIdentifier: string;
  viewUniversalIdentifier: string;
};

export const recordTableTab = ({
  tabUniversalIdentifier,
  widgetUniversalIdentifier,
  title,
  position,
  icon,
  objectUniversalIdentifier,
  viewUniversalIdentifier,
}: RecordTableTabInput) => ({
  universalIdentifier: tabUniversalIdentifier,
  title,
  position,
  icon,
  layoutMode: PageLayoutTabLayoutMode.GRID,
  widgets: [
    {
      universalIdentifier: widgetUniversalIdentifier,
      title,
      type: 'RECORD_TABLE' as const,
      objectUniversalIdentifier,
      position: {
        layoutMode: PageLayoutTabLayoutMode.GRID,
        row: 0,
        column: 0,
        rowSpan: 12,
        columnSpan: 12,
      } as const,
      configuration: {
        configurationType: 'RECORD_TABLE' as const,
        viewUniversalIdentifier,
        isUIEditable: false,
      },
    },
  ],
});
