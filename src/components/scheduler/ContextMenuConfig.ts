import type { MenuItemModel } from '@syncfusion/ej2-react-navigations';

export const contextMenuItems: MenuItemModel[] = [
  { text: 'Edit Shift', iconCss: 'e-icons e-edit', id: 'EditEvent' },
  { text: 'Delete Shift', iconCss: 'e-icons e-trash', id: 'DeleteEvent' },
  { separator: true },
  { text: 'Copy Shift', iconCss: 'e-icons e-copy', id: 'CopyEvent' },
  { text: 'Copy to Next Day', id: 'CopyToNextDay' },
  { text: 'Copy to Next Week', id: 'CopyToNextWeek' },
  { separator: true },
  { text: 'New Shift Here', iconCss: 'e-icons e-add', id: 'AddEvent' },
];
