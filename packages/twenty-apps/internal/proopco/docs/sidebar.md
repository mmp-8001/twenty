# Sidebar

The app ships workspace navigation menu items. Each item carries a visibility rule (`conditionalAvailability`, built by `visibleToRoles` in `src/utils/visible-to-roles.util.ts`) that matches the roles that see it. No rule means every role. Rules apply only when the workspace feature flag `IS_WIDGET_CONDITIONAL_AVAILABILITY_ENABLED` is on. A role change shows on the next page load. The roles live in the workspace Custom application, applied from `../proopco-workspace` with `apply-roles.sh`.

This controls the sidebar only, not access: object and row permissions still decide what a user can open.

Items are placed before Twenty's own items (negative positions), following the wireframe. Paired lists sit in a folder with one item each; a folder shows to the same roles as its items.

| Role | Sidebar |
|---|---|
| Agent | My report, My follow-ups, Contact list, My rebuy list, My customers, My history |
| Supervisor | Management dashboard, Campaigns, Admins (Agents, Frozen agents), Commission and income (Monthly incomes, Awaiting payment), My operational panel (the five Agent lists as tabs) |
| Full Admin | Management dashboard, Campaigns, Admins, Commission and income, Discount codes, Settings and reasons (Settings, Reasons) |
| Admin (Twenty's built-in) | The Full Admin items, Failed platform events, Calls |
| Member, Deactivated, any other role | No app items |

My report and Management dashboard open the same Report page. The wireframe's count badges are not shown: Twenty's sidebar has no item badges.

0.1.19 built personal sidebar items under Favorites. After installing 0.1.22 or later, delete the old «کار من» and «مدیریت» folders under Favorites by hand.

## Campaign lists

A campaign covers the contacts on its list. A Supervisor or Full Admin filters the People page, selects contacts (or Select all), then runs **Add to or remove from campaign** from Cmd+K. The list is a snapshot: contacts who match the filter later are not added on their own, so re-run the command to refresh it (adding is idempotent). One run handles up to 20,000 contacts.
