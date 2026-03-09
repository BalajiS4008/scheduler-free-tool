# Theme Audit Log

## Session: 2026-03-07 - Color Consistency Review + Verification

### 9 Fixes Applied in Previous Session (All Verified Correct)

| # | File | What Changed | Old Value | New Value |
|---|------|-------------|-----------|-----------|
| 1 | QuickInfoTemplate.module.css | `.editBtn:hover` | `background: #1a6fd9` | `opacity: 0.9` |
| 2 | QuickInfoTemplate.module.css | `.costRow` bg/border | `#15803d` family | `rgba(16,185,129,*)` |
| 3 | QuickInfoTemplate.tsx | location chip inline style | `#15803d` | `var(--status-success)` |
| 4 | ShiftEditorTemplate.module.css | `.quickBtn` colors | `#3366cc` family | `var(--sf-title-bar-bg)` + `rgba(35,130,247,*)` |
| 5 | GoogleCalendar.module.css | sync indicators | `#1565c0`/`#c62828`/`#2e7d32` | project tokens |
| 6 | StatusBar.module.css | sync badge | `#2e7d32` | `var(--status-success)` |
| 7 | OnboardingGuide.module.css | done dot | `#a0c4f7` | `rgba(35, 130, 247, 0.4)` |
| 8 | ToastNotifications.module.css | border-left | `#2382F7` hardcoded | `var(--sf-title-bar-bg)` |
| 9 | ToastNotifications.tsx | reminder case color | `#2382F7` hardcoded | `var(--sf-title-bar-bg)` |

### Additional Fix in This Session
| # | File | What Changed | Old Value | New Value |
|---|------|-------------|-----------|-----------|
| 10 | EmployeesTab.module.css | `.removeImgBtn:hover` color | `#e53935` (Material red) | `var(--warning-conflict)` |

### Remaining Accepted Hardcoded Values (Intentional)
- `rgba(35, 130, 247, *)` in CSS: Alpha tints of blue - can't use CSS var in rgba()
- `rgba(16, 185, 129, *)` in CSS: Alpha tints of green - same reason
- `#dc2626`, `#fecaca`, `#fef2f2` in QuickInfoTemplate: Delete button palette (softer red system)
- `#fef2f2` in GoogleCalendar, Employees, Locations, Roles: Error state background (semantic)
- Gray neutrals (`#f0f0f0`, `#fafafa`, `#f5f5f5`, `#1a1a1a`, `#555`, `#666`, etc.): Semantic neutrals

### Verified Token Usage
- `var(--sf-title-bar-bg)`: 17 CSS files use it correctly
- `var(--status-success)`: QuickInfoTemplate (costRow label+value, location chip), StatusBar (conflictBadge, syncBadge bg, syncDot), GoogleCalendar (syncIndicatorConnected)
- `var(--warning-conflict)`: ConfirmDialog (confirmBtn), GoogleCalendar (disconnectBtn + syncIndicatorError), StatusBar (conflictBadgeWarning, bellBadge), EmployeesTab (removeImgBtn:hover)

### Build Status
- TypeScript: 0 errors
- Vite: clean build, 460 modules transformed
- Output: 2392KB JS (593KB gzipped), 2497KB CSS (271KB gzipped)
- Chunk size warning: expected (Syncfusion full bundle)
