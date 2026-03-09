# Scheduler QA Engineer - Agent Memory

## Project
Free Employee Scheduling Tool - React 18 + Vite + TypeScript + Syncfusion EJ2 Scheduler
All 7 phases complete. Source at `E:/Tech/Sync/Scheduler-free tool/src/`

## CSS Variable System (index.css)
Primary tokens:
- `--sf-title-bar-bg: #2382F7` (blue primary - use for interactive elements, buttons, active states)
- `--status-success: #10B981` (green - conflicts free, sync badge, location chip, cost row)
- `--warning-conflict: #EF4444` (red - conflicts, errors, delete actions)
- `--warning-overtime: #F59E0B` (amber - overtime warnings)
- `--sf-ribbon-border: #E0E0E0`, `--sf-canvas-bg: #F0F0F0`, `--sf-editor-surface: #FFFFFF`

Alpha tint pattern (no CSS color-mix needed):
- Blue tints: `rgba(35, 130, 247, 0.06/0.08/0.1/0.12/0.2/0.3/0.4)` - acceptable in CSS files
- Green tints: `rgba(16, 185, 129, 0.08/0.1/0.25)` - acceptable in CSS files
- These cannot use CSS vars inside rgba() - raw values intentional

## Theme Audit Results (Session: 2026-03-07)
See `theme-audit.md` for full details.
- All 9 color fixes from previous session verified CORRECT
- Additional fix applied: `EmployeesTab.module.css` `#e53935` -> `var(--warning-conflict)`
- Build: clean, 0 TypeScript errors, 460 modules, 2392KB JS / 2497KB CSS

## Key File Paths
- CSS tokens: `src/index.css` (lines 13-66)
- QuickInfo popup: `src/components/scheduler/QuickInfoTemplate.module.css` + `.tsx`
- Shift editor: `src/components/scheduler/ShiftEditorTemplate.module.css`
- Google calendar styles: `src/components/google-calendar/GoogleCalendar.module.css`
- Status bar: `src/components/layout/StatusBar.module.css`
- Onboarding: `src/components/onboarding/OnboardingGuide.module.css`
- Toast: `src/components/reminders/ToastNotifications.module.css` + `.tsx`
- Employees tab: `src/components/ribbon-tabs/EmployeesTab.module.css`

## Build Command
`npm run build` from project root - TypeScript + Vite. Chunk size warning is expected (~2.4MB for full Syncfusion bundle).

## Testing Limitation
Bash background processes and browser navigation tools may require user permission. For visual testing, user must run `npm run dev` and allow browser tool access.
