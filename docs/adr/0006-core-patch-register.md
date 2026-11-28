# Core patches are listed in one register

This fork changes upstream packages only for the reasons listed below. A core change that isn't on this list is a mistake: either revert it or add it here with a reason. Nothing here is sent upstream. Changes outside `packages/twenty-*` (agent tooling, `CLAUDE.md`, `GLOSSARY.md`, `docs/`, `.github/workflows/ci-proopco.yaml`) don't count as core patches.

## Persian right-to-left

Proopco's users work in Persian. Upstream sets the page direction from the locale but leaves a long tail of left-only layout.

- The Vazirmatn font, logical CSS (`*-inline-*`) and mirrored directional icons (`.rtl-mirror`) across `twenty-front` and `twenty-ui`.
- Left-to-right islands for codes, URLs, OTP inputs, numbers and canvases.
- Direction-aware keyboard navigation, scrolling and popups.
- The spreadsheet import dialog falls back to the locale direction, because upstream forces `ltr` when its `rtl` option is unset.
- `dynamicActivate` saves the locale to `localStorage`, so returning users get Persian on the sign-in page.

## Jalali calendar

See [ADR-0005](0005-jalali-calendar-as-private-core-patch.md).

- The workspace member `calendar` field (server entity, DTO, standard field, `2-66` workspace upgrade command) and the `calendar` field in the generated front GraphQL.
- The Jalali date picker in `twenty-ui`, plus Jalali formatting and the Calendar setting in `twenty-front`.
- The record timeline groups by Jalali month for Jalali members and names months in the app locale, not the browser's.

## Role-scoped sidebar items

Proopco shows each role only the sidebar items it uses.

- `navigationMenuItem.visibleToRoleUniversalIdentifiers` (entity, manifest type, `2-66` instance upgrade command). It is filtered on read and on live events, matching the caller's own role and ignoring system side-effect role targets.
- It hides links but doesn't restrict access. Callers without a user, such as API keys, see every item. Data is protected by roles and row rules.
- Upstream upgrade builders in `2-61/` and `2-64/` set it to `null`, because entities must declare every field (`Required<NavigationMenuItemEntity>`).

## Right-to-left in front components

Proopco's front components use `twenty-ui` inside the remote-dom sandbox.

- The front-component build wraps components that import `twenty-ui` in `DirectionProvider` (`twenty-shared`), and the SDK exports `useTextDirection`.
- The renderer forwards bubbling events from the document to `window`, because base-ui listens there.

## Not a core patch: where the member roles live

Upstream refuses member roles, row rules and field permissions in marketplace apps. Proopco's Agent, Supervisor, Full Admin and Deactivated roles therefore live in each workspace's Custom application, applied from `packages/twenty-apps/internal/proopco-workspace` with `apply-roles.sh` after proopco is installed. They keep their universal identifiers, so the app and the sidebar match on them unchanged.
