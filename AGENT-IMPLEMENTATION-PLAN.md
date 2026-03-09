# Agent Implementation Plan: Free Employee Scheduling Tool

## Syncfusion EJ2 React Scheduler - Full Feature Revamp

> **Reference Analyzed:** [CrewHR Free Employee Scheduling Software](https://crewhr.com/free-employee-scheduling-software)
> **Target Layout:** [Syncfusion Free Online DOCX Editor](https://www.syncfusion.com/free-tools/online-docx-editor/) (click "Create New Document")
> **Tech Stack:** React + Vite + TypeScript + Syncfusion EJ2 React Scheduler (`@syncfusion/ej2-react-schedule`)
> **Design Principle:** Mirror the exact Syncfusion DOCX Editor page layout and theme, replacing the document editor with a Scheduler. Single-source-of-truth for all entities. No duplicate workflows.
> **Claude Agent:** `.claude/agents/scheduler-builder.md` - Use this agent to implement features from this plan. It enforces all architecture rules, design tokens, and single-source patterns automatically.

---

## Table of Contents

1. [Target Page Layout Analysis (Syncfusion DOCX Editor)](#1-target-page-layout-analysis-syncfusion-docx-editor)
2. [Deep Analysis of Reference (CrewHR) Features](#2-deep-analysis-of-reference-crewhr-features)
3. [Problem Statement & Design Philosophy](#3-problem-statement--design-philosophy)
4. [Exact Layout Mapping: DOCX Editor to Scheduler](#4-exact-layout-mapping-docx-editor-to-scheduler)
5. [Theme & Design Tokens](#5-theme--design-tokens)
6. [Feature Modules & Implementation Plan](#6-feature-modules--implementation-plan)
7. [Syncfusion EJ2 Features to Leverage](#7-syncfusion-ej2-features-to-leverage)
8. [Additional Features: Google Calendar & Reminders](#8-additional-features-google-calendar--reminders)
9. [Project Structure](#9-project-structure)
10. [Implementation Phases](#10-implementation-phases)
11. [Component Architecture](#11-component-architecture)
12. [Data Models](#12-data-models)
13. [State Management Design](#13-state-management-design)
14. [Landing Page (Pre-Editor)](#14-landing-page-pre-editor)

---

## 1. Target Page Layout Analysis (Syncfusion DOCX Editor)

### 1.1 Page Anatomy (Pixel-Perfect Reference)

The Syncfusion DOCX Editor page after clicking "Create New Document" has **exactly 5 vertical zones** stacked top-to-bottom:

```
+============================================================================+
| ZONE 1: TITLE BAR (blue #2382F7 background, ~40px height)                 |
| [<- Back] [Document Name - editable]            [Download btn] [Print btn] |
+============================================================================+
| ZONE 2: RIBBON TOOLBAR                                                      |
| Tab Row: [File] [Home*] [Insert] [Layout] [Review] [View] [References]    |
|          [Developer]                    [Powered by Syncfusion DOCX SDK]   |
|----------------------------------------------------------------------------|
| Tool Strip: Context-sensitive toolbar for active tab                       |
| (Home tab shows: Undo/Redo | Cut/Copy/Paste | Font/Size | B/I/U/S | etc) |
+============================================================================+
| ZONE 3: MAIN CANVAS (fills remaining viewport height, light gray bg)       |
|                                                                             |
|  +---[Vertical Ruler]---+                                                  |
|  |                      |                                                  |
|  |  [Horizontal Ruler]  |                                                  |
|  |  +----------------+  |                                                  |
|  |  |                |  |                                                  |
|  |  |  DOCUMENT      |  |  <-- This is where the SCHEDULER goes           |
|  |  |  EDITOR        |  |                                                  |
|  |  |  CANVAS        |  |                                                  |
|  |  |                |  |                                                  |
|  |  +----------------+  |                                                  |
|  |                      |                                                  |
|  +----------------------+                                                  |
+============================================================================+
| ZONE 4: STATUS BAR (~32px, light bg)                                       |
| [Page 1 of 1] [Spelling dropdown]       [Page view icons] [Zoom: 100% v]  |
+============================================================================+
| ZONE 5: PROMO BANNER (~50px, white bg with subtle border)                  |
| [DOCX icon] "Want a Word-style editor?" [Start Free Trial ->] [Req Demo]  |
+============================================================================+
```

### 1.2 Exact Color Values Extracted

| Element | Color | CSS |
|---------|-------|-----|
| **Title Bar background** | Syncfusion Blue | `#2382F7` |
| **Title Bar text** | White | `#FFFFFF` |
| **Back arrow icon** | White | `#FFFFFF` |
| **Download/Print buttons** | White text on blue bg | `color: #FFF; background: transparent` |
| **Ribbon Tab Row background** | White | `#FFFFFF` |
| **Active Tab text** | Blue (selected) | `#2382F7` with blue underline |
| **Inactive Tab text** | Dark gray | `#333333` |
| **Ribbon Tool Strip background** | White | `#FFFFFF` with subtle bottom border `#E0E0E0` |
| **Tool buttons** | Medium gray icons | `#666666`, hover: `#F5F5F5` bg |
| **Main Canvas background** | Light gray | `#F0F0F0` (area around the document) |
| **Document/Editor surface** | Pure white | `#FFFFFF` with subtle shadow |
| **Ruler background** | Light gray | `#E8E8E8` with tick marks |
| **Status Bar background** | White | `#FFFFFF` with top border `#E0E0E0` |
| **Status Bar text** | Medium gray | `#666666` |
| **Promo Banner background** | White | `#FFFFFF` with top border `#E5E7EB` |
| **Promo CTA button** | Blue filled | `background: #2382F7; color: #FFF; border-radius: 4px` |
| **Promo secondary link** | Blue text | `color: #2382F7` |

### 1.3 Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Title Bar document name | System / Segoe UI | 14px | 600 (semibold) |
| Ribbon Tab labels | Segoe UI | 13px | 400 (normal) |
| Tool button labels | Segoe UI | 11px | 400 |
| Status Bar text | Segoe UI | 12px | 400 |
| Promo Banner text | Segoe UI | 14px | 400, bold for emphasis |

### 1.4 Key Layout Behaviors

- **No sidebar** - The DOCX editor is full-width with no left/right panels
- **Title bar is always fixed** at top
- **Ribbon is collapsible** - Tab row stays, tool strip can collapse
- **Canvas fills all remaining height** between ribbon and status bar
- **Status bar is always fixed** at bottom
- **Promo banner is fixed** below status bar (dismissible)
- **No Syncfusion website header/nav** visible in the editor view (the regular site nav disappears)
- **Back arrow** returns to the landing page

---

## 2. Deep Analysis of Reference (CrewHR) Features

### 2.1 Features Identified from CrewHR

| Feature | Description | UX Issues Found |
|---------|-------------|-----------------|
| **Employee Management** | Add/edit employees with name, color, assigned roles, hourly wage, max hours/week, min hours between shifts | "Add Employee" appears in **3 places** (toolbar + empty state + calendar grid area) - redundant |
| **Role Management** | Create roles with name, default hourly rate, color | Separate dialog, no inline editing |
| **Location Management** | Multiple locations with location filter dropdown | Location filter disconnected from location CRUD |
| **Shift Creation** | Click cell: employee, location, role, date, start/end time (AM/PM quick buttons), break, notes, cost preview, employee constraints display | Well-structured but modal-based |
| **Calendar Views** | Week, Month (Horizontal), Month | Only 3 views, no timeline/agenda/day |
| **Drag & Drop** | Drag shifts between cells with conflict prevention | Help tooltip always visible on load |
| **Scheduling Wizard** | AI-powered auto-scheduling | Premium upsell only, not functional |
| **Settings** | Time format (12h/24h), week start (Mon/Sun), timezone, default view, conflict/overtime/understaffing notification toggles | Basic but functional |
| **Import/Export** | JSON import/export only | No Excel/PDF/Print/ICS |
| **Test Data** | Load 8 sample employees with shifts | Good for onboarding |
| **Auto-Save** | LocalStorage persistence | No backup/cloud option |
| **Labor Cost Tracking** | Per-shift cost = (hours - break) * hourly wage | Shown only in shift creation dialog |
| **Conflict Detection** | Warns about overlapping shifts, min rest hours | Toggle-able in settings |
| **Overtime Warnings** | Per-employee weekly hours tracking | Shows "X shifts - Yh" next to employee name |
| **Employee Constraints** | Max hours/week, min rest between shifts displayed during shift creation | Inline constraint display is good |

### 2.2 CrewHR UI Component Details (for parity)

**Shift Creation Dialog Fields:**
- Employee selector (dropdown)
- Location selector (dropdown, default "Main Location")
- Role selector (dropdown, filtered by employee's roles)
- Date (date input)
- Start Time (text input + AM/PM toggle + quick-pick buttons: 9:00, 12:00, 1:00, 5:00, 6:00)
- End Time (same format)
- Break Duration (number input, minutes)
- Duration display (auto-calculated: "8.5 hours")
- Cost display (auto-calculated: "$238.00 estimated cost")
- Employee Constraints box (shows max hours/week, min rest between shifts)
- Notes (textarea, optional)

**Employee Form Fields:**
- Name (required)
- Color (17-color palette picker, auto-generated if not selected)
- Assigned Roles (multi-select from existing roles)
- Hourly Wage (number)
- Max Hours/Week (number)
- Min Hours Between Shifts (number)

**Role Form Fields:**
- Role Name (required)
- Default Hourly Rate (number, optional, "employee wages override this")
- Color (12-color palette picker)

**Settings Categories:**
- Date & Time: Time Format, Week Starts On, Timezone (with browser auto-detect)
- Calendar Display: Default View
- Notifications & Warnings: Conflict Warnings toggle, Overtime Warnings toggle, Understaffing Alerts toggle

### 2.3 UX Problems in CrewHR to Fix

1. **Duplicate "Add Employee" in 3 places** - Toolbar button, empty state button, calendar grid "+ Add Employees" button
2. **Duplicate "Add Roles" in 3 places** - Same redundancy pattern
3. **Duplicate "Add Locations" in 3 places** - Same redundancy pattern
4. **No unified setup flow** - Must separately add roles -> employees -> locations before any shifts
5. **Modal-heavy UX** - Every action is a full overlay modal. No inline editing.
6. **No recurring shifts** - Employees repeat same schedule weekly; must recreate manually
7. **No Google Calendar sync** - Cannot see personal commitments
8. **No reminders** - No notifications for upcoming shifts
9. **Limited views** - Missing Day, Timeline, Agenda, Year views
10. **No print/PDF/Excel export** - Only JSON
11. **No context menu** - No right-click actions on shifts
12. **No keyboard shortcuts** - Mouse-only interaction
13. **No copy/paste schedule** - Cannot duplicate week schedules
14. **No block events** - Cannot mark holidays/unavailability

---

## 3. Problem Statement & Design Philosophy

### Problem
The reference tool (CrewHR) duplicates entity management (add employee/role/location) across multiple scattered entry points, creating confusion. It also lacks modern scheduling features and uses a custom-built grid instead of leveraging Syncfusion's powerful built-in capabilities.

### Design Philosophy

```
RULE 1: MIRROR THE SYNCFUSION DOCX EDITOR LAYOUT EXACTLY
        - Same title bar style, ribbon pattern, canvas area, status bar, promo banner
        - Replace document editor with Syncfusion ScheduleComponent
        - User should feel this is a Syncfusion free tool, not a CrewHR clone

RULE 2: SINGLE SOURCE OF TRUTH
        - Each entity (Employee, Role, Location) managed from ONE place only
        - Use ribbon tabs/panels instead of duplicate modals

RULE 3: SYNCFUSION-NATIVE FIRST
        - Use built-in Syncfusion features wherever possible
        - Do not rebuild what already exists in EJ2
```

---

## 4. Exact Layout Mapping: DOCX Editor to Scheduler

### 4.1 Zone-by-Zone Mapping

```
DOCX EDITOR                          SCHEDULER EQUIVALENT
=============                         ====================

ZONE 1: TITLE BAR                     ZONE 1: TITLE BAR
[<-] "New Document"                   [<-] "My Schedule" (editable name)
[Download] [Print]                    [Import] [Export v] [Print]

ZONE 2: RIBBON                        ZONE 2: RIBBON
Tabs: File|Home|Insert|Layout|        Tabs: File|Schedule|Employees|Roles|
      Review|View|References|               Locations|View|Settings
      Developer
                                      Each tab has its own tool strip:
Home toolbar: formatting tools        Schedule: Nav arrows, Today, Date range,
                                               view switcher, quick filters
                                      Employees: Add Employee, employee list,
                                               search, bulk actions
                                      Roles: Add Role, role list, color mgmt
                                      Locations: Add Location, location list
                                      View: Day|Week|Month|Timeline|Agenda|Year,
                                            grouping, zoom, work hours
                                      Settings: Time format, week start, timezone,
                                               notifications, Google Calendar

ZONE 3: MAIN CANVAS                   ZONE 3: MAIN CANVAS
Document editor (white page           Syncfusion ScheduleComponent
on gray background)                   (full scheduler on light gray background)

ZONE 4: STATUS BAR                    ZONE 4: STATUS BAR
[Page 1 of 1] [Spelling]             [Shifts: 24] [Hours: 187.5h]
[View icons] [Zoom: 100%]            [Cost: $4,280] [Conflicts: 0]
                                      [Google Sync: Connected] [Reminder: On]

ZONE 5: PROMO BANNER                  ZONE 5: PROMO BANNER
[DOCX icon] "Want a Word-style..."   [Schedule icon] "Want pro scheduling
[Start Free Trial ->]                 in your app?"
[Request Demo]                        [Try Scheduler SDK ->] [View Demos]
```

### 4.2 Visual Wireframe (Pixel-Accurate to DOCX Editor)

```
+============================================================================+
| [<-]  My Schedule                              [Import] [Export v] [Print] |
| #2382F7 blue background, white text, ~40px height                          |
+============================================================================+
| [File] [Schedule*] [Employees] [Roles] [Locations] [View] [Settings]      |
|   white bg, blue underline on active tab               [Powered by ...]    |
|----------------------------------------------------------------------------|
| Schedule Tab toolbar:                                                       |
| [< Prev] [Today] [Next >] | Mar 2 - 8, 2026 | [All Locations v]          |
|                    [Day] [Week*] [WorkWeek] [Month] [Timeline] [Agenda]    |
+============================================================================+
|                                                                             |
|  +-----------------------------------------------------------------------+ |
|  |                                                                       | |
|  |     Mon 2    Tue 3    Wed 4    Thu 5    Fri 6    Sat 7    Sun 8      | |
|  |  ---------|---------|---------|---------|---------|---------|--------- | |
|  |  Sarah J  | 8a-4p   |         | 8a-4p   |         |  9a-5p  |        | |
|  |  3s 22.5h | Manager |         | Manager |         | Manager |        | |
|  |  ---------|---------|---------|---------|---------|---------|--------- | |
|  |  Mike C   |11a-8p   | 11a-8p  | 11a-8p  | 11a-8p  | 11a-8p  |10a-6p | |
|  |  6s 47.5h | Server  | Server  | Server  | Server  | Server  |Server  | |
|  |  ---------|---------|---------|---------|---------|---------|--------- | |
|  |  (... more employees ...)                                             | |
|  |                                                                       | |
|  +-----------------------------------------------------------------------+ |
|  Light gray (#F0F0F0) background around white scheduler surface            |
+============================================================================+
| Shifts: 34 | Total Hours: 245.5h | Labor Cost: $5,890 | Conflicts: 0     |
| white bg, gray text, ~32px height                 [Google: Synced] [100%] |
+============================================================================+
| [Calendar icon] Want pro scheduling in your app?                           |
| Try our Scheduler SDK - build, manage, and optimize!                       |
|                            [Start Free Trial ->] [View Demos]             |
+============================================================================+
```

### 4.3 Ribbon Tab Contents (Detailed)

#### File Tab (Dropdown/Panel like DOCX File menu)
- New Schedule
- Open Schedule (import JSON)
- Save (auto-save status)
- Export As > JSON / Excel / ICS / PDF
- Print
- Clear All Data
- Load Test Data (demo data)

#### Schedule Tab (Default Active - Navigation & Quick Actions)
**Tool Strip Row 1:**
- [< Prev] [Today] [Next >] — Date navigation
- Date Range Display: "Mar 2 - 8, 2026"
- Location Filter: [All Locations v] dropdown
- [+ New Shift] button (primary action)

**Tool Strip Row 2 (or same row, right-aligned):**
- View Switcher: [Day] [Week*] [WorkWeek] [Month] [Timeline] [Agenda] [Year]
- Group By: [Employee v] / Role / Location / Date
- [Search] icon button

#### Employees Tab (THE ONE PLACE for Employee Management)
**Tool Strip:**
- [+ Add Employee] button (primary)
- [Search Employees] input
- [Sort: Name v] dropdown
- [Filter: Active v] dropdown
- [Bulk Import] button

**Below tool strip (in canvas area or dropdown panel):**
- Scrollable employee list with inline edit/delete
- Each employee card: Color dot | Name | Role badges | Hours this week | [Edit] [Delete]
- Click employee to expand inline edit form

#### Roles Tab (THE ONE PLACE for Role Management)
**Tool Strip:**
- [+ Add Role] button
- Role list with inline edit
- Each role: Color dot | Name | Default Rate | Employee count | [Edit] [Delete]

#### Locations Tab (THE ONE PLACE for Location Management)
**Tool Strip:**
- [+ Add Location] button
- Location list with inline edit
- Each location: Name | Address | Hours | [Edit] [Delete]

#### View Tab (Display Configuration)
**Tool Strip:**
- Views: [Day] [Week] [WorkWeek] [Month] [Timeline] [TimelineWeek] [TimelineMonth] [Agenda] [Year]
- Time Scale: [15min] [30min*] [1hr]
- Working Hours: [Start: 8:00] [End: 18:00]
- [Show Weekends] toggle
- Row Height: [Compact] [Comfortable*]
- Color By: [Employee*] [Role] [Location]

#### Settings Tab (All Configuration)
**Tool Strip (grouped sections):**
- Date & Time: [12h*/24h] [Week Start: Mon v] [Timezone v]
- Notifications: [Conflicts: On] [Overtime: On] [Understaffing: On] [Reminders: On]
- Google Calendar: [Connect Google Calendar] button / [Sync Status] / [Settings]
- Data: [Auto-Save: On] [Storage Used: 2.4MB]

---

## 5. Theme & Design Tokens

### 5.1 CSS Custom Properties (Match DOCX Editor Exactly)

```css
:root {
  /* Primary Colors - from Syncfusion DOCX Editor */
  --sf-title-bar-bg: #2382F7;
  --sf-title-bar-text: #FFFFFF;
  --sf-title-bar-height: 40px;

  /* Ribbon */
  --sf-ribbon-bg: #FFFFFF;
  --sf-ribbon-border: #E0E0E0;
  --sf-ribbon-tab-active: #2382F7;
  --sf-ribbon-tab-inactive: #333333;
  --sf-ribbon-tab-hover-bg: #F5F5F5;
  --sf-ribbon-tab-height: 36px;
  --sf-ribbon-toolbar-height: 44px;

  /* Canvas Area */
  --sf-canvas-bg: #F0F0F0;
  --sf-editor-surface: #FFFFFF;
  --sf-editor-shadow: 0 1px 4px rgba(0,0,0,0.1);

  /* Status Bar */
  --sf-statusbar-bg: #FFFFFF;
  --sf-statusbar-border: #E0E0E0;
  --sf-statusbar-text: #666666;
  --sf-statusbar-height: 32px;

  /* Promo Banner */
  --sf-promo-bg: #FFFFFF;
  --sf-promo-border: #E5E7EB;
  --sf-promo-height: 50px;
  --sf-promo-cta-bg: #2382F7;
  --sf-promo-cta-text: #FFFFFF;
  --sf-promo-link: #2382F7;

  /* General */
  --sf-font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
  --sf-border-radius: 4px;
  --sf-transition: 150ms ease;

  /* Scheduler-Specific Colors */
  --shift-manager: #3B82F6;     /* Blue */
  --shift-server: #10B981;      /* Green */
  --shift-chef: #EF4444;        /* Red */
  --shift-bartender: #8B5CF6;   /* Purple */
  --shift-host: #F59E0B;        /* Amber */
  --shift-line-cook: #EC4899;   /* Pink */
  --shift-google-event: #E5E7EB; /* Light gray for imported events */

  /* Conflict/Warning Colors */
  --warning-conflict: #EF4444;
  --warning-overtime: #F59E0B;
  --warning-understaffing: #3B82F6;
  --status-success: #10B981;
}
```

### 5.2 Syncfusion Theme Configuration

```typescript
// Use Syncfusion's built-in Material 3 or Fluent theme
// Import in index.css:
// @import '@syncfusion/ej2-base/styles/material3.css';
// @import '@syncfusion/ej2-react-schedule/styles/material3.css';
// @import '@syncfusion/ej2-react-navigations/styles/material3.css'; // For Ribbon/Tabs

// Override Syncfusion variables to match the DOCX Editor blue:
.e-schedule .e-toolbar .e-tbar-btn:hover {
  background: var(--sf-ribbon-tab-hover-bg);
}
.e-schedule .e-header-cells {
  background: var(--sf-editor-surface);
}
```

---

## 6. Feature Modules & Implementation Plan

### Module 1: Page Shell (Mirror DOCX Editor Layout)

**Purpose:** Exact replication of the 5-zone layout from Syncfusion DOCX Editor.

#### 1A. Title Bar Component
- Blue (#2382F7) background, 40px height
- Left: Back arrow (returns to landing page) + Schedule name (editable, click to rename)
- Right: [Import] [Export dropdown] [Print] buttons in white
- Must look identical to DOCX editor title bar

#### 1B. Ribbon Component (Syncfusion Tab or custom)
- Tab row with: File | Schedule | Employees | Roles | Locations | View | Settings
- Active tab has blue (#2382F7) underline, same style as DOCX Home/Insert/Layout tabs
- Right-aligned: Syncfusion logo + "Powered by Syncfusion Scheduler SDK" link
- Each tab reveals its own tool strip below (same pattern as DOCX ribbon)
- Tool strip has grouped sections separated by thin vertical dividers

#### 1C. Main Canvas Area
- Light gray (#F0F0F0) background filling all remaining viewport height
- White scheduler surface centered with subtle shadow (like the document page)
- Syncfusion ScheduleComponent fills this area
- No left/right sidebar (matching DOCX editor pattern)

#### 1D. Status Bar Component
- White background, 32px height, top border
- Left: [Shifts: 34] | [Total Hours: 245.5h] | [Labor Cost: $5,890] | [Conflicts: 0 checkmark]
- Right: [Google: Synced icon] | [Reminders: On] | [View layout icons] | [Zoom: 100% dropdown]

#### 1E. Promo Banner Component
- White background, ~50px, top border
- Left: Calendar icon + "Want professional scheduling in your app?" + **"Try our Scheduler SDK"** bold
- Right: [Start Free Trial ->] blue button + [View Demos] link
- Dismissible with X button (like DOCX promo)

### Module 2: Ribbon Tab - Employees (Single Source for Employee CRUD)

**Purpose:** THE ONE AND ONLY PLACE to manage employees. Replaces all duplicate add-employee patterns from CrewHR.

#### 2A. Employee Toolbar
- [+ Add Employee] primary blue button
- Search input with icon
- Sort dropdown (Name A-Z, Hours, Role)
- Active/Inactive filter

#### 2B. Employee Panel (drops down below toolbar or uses canvas overlay)
- Scrollable card list of all employees
- Each card shows: color avatar | name | role badges | "X shifts - Yh this week" | edit/delete icons
- Click [+ Add Employee] shows inline form at top of list:
  - Name (required text input)
  - Color (palette picker, auto-assigned)
  - Assigned Roles (multi-select chips from Roles tab data)
  - Hourly Wage (number)
  - Max Hours/Week (number, default 40)
  - Min Hours Between Shifts (number, default 8)
  - [Save] [Cancel] buttons
- Click existing employee card to expand inline edit form (same fields)
- Delete with confirmation dialog
- **NO employee form appears anywhere else in the app**

### Module 3: Ribbon Tab - Roles (Single Source for Role CRUD)

#### 3A. Role Toolbar & Panel
- [+ Add Role] button
- Inline list of roles: color dot | name | default rate | employee count
- Add/edit inline form: Name, Default Hourly Rate, Color
- **NO role form anywhere else**

### Module 4: Ribbon Tab - Locations (Single Source for Location CRUD)

#### 4A. Location Toolbar & Panel
- [+ Add Location] button
- Inline list: name | address | operating hours
- Add/edit inline form: Name, Address, Operating Hours (start/end)
- **NO location form anywhere else**

### Module 5: Ribbon Tab - Schedule (Main Interaction)

#### 5A. Navigation & Filters
- Date navigation: [<] [Today] [>] + current date range display
- Location filter dropdown (from Locations tab data)
- [+ New Shift] primary action button
- View switcher segment buttons

#### 5B. Scheduler Canvas (Syncfusion ScheduleComponent)
- Fills Zone 3 (main canvas area)
- White surface on gray background (like document page on DOCX editor)
- All Syncfusion views: Day, Week, WorkWeek, Month, TimelineDay, TimelineWeek, Agenda, Year
- Resource grouping by Employee (default), Role, Location

#### 5C. Shift/Event Editor (Syncfusion Editor Template)
Custom editor template (replaces Syncfusion default):
- Employee selector (dropdown, data from Employees tab store - SINGLE SOURCE)
- Location selector (dropdown, data from Locations tab store - SINGLE SOURCE)
- Role selector (filtered by selected employee's assigned roles - SINGLE SOURCE)
- Date picker
- Start Time (with AM/PM toggle + quick-pick buttons: 9:00, 12:00, 1:00, 5:00, 6:00 - matching CrewHR)
- End Time (same format)
- Break Duration (number, minutes)
- Duration + Cost preview (auto-calculated, displayed inline)
- Employee Constraints display (shows max hours/week, min rest - from employee data)
- Recurrence editor (Syncfusion built-in RecurrenceEditor)
- Reminder dropdown (None, 5min, 15min, 30min, 1hr, 1day)
- Notes (textarea, optional)

#### 5D. Quick Info Template
On shift click popup:
- Employee name + color avatar
- Time range + duration
- Role badge + Location
- Cost estimate
- Quick actions: [Edit] [Delete] [Copy] [Move to...]
- If recurring: [Edit This Shift] [Edit All in Series]

#### 5E. Context Menu (Right-Click)
- Edit Shift
- Copy Shift
- Delete Shift
- Copy to Next Day / Next Week
- Set as Recurring
- View Employee Details (scrolls to Employees tab)

### Module 6: Google Calendar Integration

#### 6A. Connection (in Settings Tab)
- [Connect Google Calendar] button triggers OAuth2 PKCE flow
- After auth: Calendar selection dropdown
- Sync direction: [Import Only] [Export Only] [Two-Way]
- Auto-sync interval: [5min] [15min] [30min] [Manual]

#### 6B. Event Display
- Google Calendar events shown on scheduler as semi-transparent read-only blocks
- Different styling: dashed border, gray (#E5E7EB) background, Google Calendar icon
- Tooltip shows: "Google Calendar - Event Name"
- Cannot edit/delete Google events (read-only)
- Prevents scheduling shifts during Google Calendar events (conflict warning)

#### 6C. Sync Architecture
```
User Browser
    |
    v
[React App] --> [Google OAuth2 PKCE] --> [Google Calendar API v3]
    |                                           |
    v                                           v
[ScheduleComponent] <-- merge <-- [Google Events (IsReadonly: true)]
    |
    v
[Local Shifts (localStorage)] --> optional push --> [Google Calendar]
```

**Syncfusion Reference:** `schedule/calendar-integration` demo + `SyncfusionExamples/react-scheduler-crud-google-calendar` GitHub repo

### Module 7: Reminders & Notifications

#### 7A. Shift Reminders
- Configurable per shift: None, 5min, 15min, 30min, 1hr, 2hr, 1day before
- Default reminder time configurable in Settings tab
- **Syncfusion Toast Component** for in-app notifications (top-right position)
- **Browser Notification API** for background alerts (with permission request)
- Sound alert option (subtle chime)
- **Syncfusion Reference:** `schedule/reminder` demo

#### 7B. System Alerts
- Overtime warning: Employee approaching/exceeding max hours/week
- Conflict warning: Overlapping shifts or insufficient rest time
- Understaffing alert: Below minimum staff per role/location/time
- Displayed as colored badges in Status Bar: Conflicts(0), Overtime(0)

#### 7C. Notification Indicator
- Bell icon in Status Bar (right side)
- Badge count for unread notifications
- Click to show dropdown list of recent alerts
- Each notification: type icon + message + timestamp + dismiss button

### Module 8: Advanced Scheduling Features

#### 8A. Recurring Shifts
- Syncfusion built-in RecurrenceEditor in shift editor
- Patterns: Daily, Weekly (specific days), Bi-weekly, Monthly
- Edit single occurrence vs entire series
- Reference: `schedule/recurrence-events`

#### 8B. Shift Templates (via File Tab)
- Save common shift configs as templates: "Morning 8-4", "Evening 5-11", etc.
- Quick-apply from context menu or shift editor
- Stored in localStorage

#### 8C. Copy/Paste Schedule
- Copy entire week schedule to clipboard
- Paste to another week (Syncfusion clipboard module)
- Reference: `schedule/clipboard`

#### 8D. Block Events
- Mark holidays, maintenance, unavailability as blocked time
- Prevents shift scheduling in blocked periods
- Reference: `schedule/block-events`

#### 8E. Drag & Drop
- Built-in shift drag between cells
- Multi-drag: Select multiple shifts and move together
- External drag: Drag employee from Employees tab panel to calendar cell
- References: `schedule/external-drag-drop`, `schedule/multi-drag`

### Module 9: Data & Export (File Tab + Export Button)

#### 9A. Import/Export
- **JSON** import/export (primary, backward-compatible)
- **Excel** export with formatting (Syncfusion ExcelExport module)
- **ICS/iCal** export for calendar apps (Syncfusion CalendarExport module)
- **Print** optimized layout (Syncfusion Print module)
- **PDF** via print-to-PDF browser feature

#### 9B. Export Button (Title Bar)
- Dropdown: [Export as JSON] [Export as Excel] [Export as ICS] [Print]
- Matches DOCX editor's [Download] button position

#### 9C. Data Persistence
- LocalStorage auto-save with debounce (300ms)
- IndexedDB fallback for large datasets (>5MB)
- Manual JSON backup/restore via File tab

---

## 7. Syncfusion EJ2 Features to Leverage

### Direct Feature Mapping (35 Syncfusion Demos Used)

| Syncfusion Demo | Our Feature | Where Used |
|----------------|-------------|------------|
| `schedule/overview` | Main scheduler canvas | Zone 3 canvas |
| `schedule/calendar-integration` | Google Calendar sync | Settings tab + canvas overlay |
| `schedule/reminder` | Shift reminders | Toast notifications + status bar |
| `schedule/recurrence-events` | Recurring shifts | Shift editor template |
| `schedule/block-events` | Holiday/blocked time | File tab > Add Block Event |
| `schedule/external-drag-drop` | Drag employee to cell | Employees tab > canvas |
| `schedule/multi-drag` | Move multiple shifts | Schedule tab interaction |
| `schedule/timeline-resource-grouping` | Employee/Role/Location grouping | View tab grouping selector |
| `schedule/resources` | Employees as resources | Resource configuration |
| `schedule/group-editing` | Edit grouped shifts | Context menu action |
| `schedule/editor-template` | Custom shift editor | Shift creation/edit dialog |
| `schedule/quick-info-template` | Shift click popup | Shift click interaction |
| `schedule/tooltip` | Shift hover details | Event hover |
| `schedule/context-menu` | Right-click actions | Shift/cell right-click |
| `schedule/excel-export` | Excel export | File tab + Export button |
| `schedule/calendar-export-import` | ICS import/export | File tab + Export button |
| `schedule/print` | Print schedule | Title bar Print button |
| `schedule/clipboard` | Copy/paste shifts | Context menu + keyboard |
| `schedule/virtual-scrolling` | Large team performance | Automatic for 50+ employees |
| `schedule/search-events` | Find shifts | Schedule tab search |
| `schedule/inline-editing` | Quick shift edit | Double-click shift |
| `schedule/cell-template` | Custom cell rendering | Canvas cells |
| `schedule/date-header-template` | Day header with stats | Column headers |
| `schedule/event-template` | Custom shift card | Shift visual on calendar |
| `schedule/header-bar` | Custom toolbar | Ribbon integration |
| `schedule/work-days` | Working day config | View tab |
| `schedule/work-hours` | Operating hours | View tab |
| `schedule/time-scale` | Time slot intervals | View tab: 15/30/60 min |
| `schedule/adaptive-rows` | Auto-height rows | Canvas display |
| `schedule/keyboard-interaction` | Keyboard shortcuts | Global shortcuts |
| `schedule/read-only-events` | Google Calendar events | Google sync overlay |
| `schedule/overlap-events` | Multiple shifts per cell | Built-in |
| `schedule/year` | Annual planning | View tab |
| `schedule/agenda` | Upcoming shifts list | View tab |
| `schedule/scroll-to` | Navigate to date | Schedule tab Today button |
| `schedule/employee-shift-management` | Reference patterns | Sample data structure |

---

## 8. Additional Features: Google Calendar & Reminders

### 8.1 Google Calendar Integration Architecture

```
[React App]
    |
    +-- GoogleCalendarService.ts
    |       |
    |       +-- authenticate() --> Google OAuth2 PKCE
    |       +-- fetchEvents(calendarId, timeMin, timeMax) --> GET events
    |       +-- createEvent(calendarId, event) --> POST shift to Google
    |       +-- updateEvent(calendarId, eventId, event) --> PUT
    |       +-- deleteEvent(calendarId, eventId) --> DELETE
    |
    +-- googleCalendarStore.ts (Zustand)
    |       |
    |       +-- isConnected, accessToken, calendarId
    |       +-- googleEvents[] (fetched events)
    |       +-- syncDirection, syncInterval
    |
    +-- ScheduleComponent dataSource = [...localShifts, ...googleEvents.map(toReadOnly)]
```

### 8.2 Reminder System Architecture

```
[ReminderService.ts] (singleton)
    |
    +-- init() --> scans all shifts, sets up timers
    +-- onShiftChange() --> recalculates timers
    +-- checkReminders() --> runs every 60s
    |
    +-- trigger(shift) -->
    |       +-- Syncfusion ToastComponent (in-app, top-right)
    |       +-- new Notification() (browser push, if permitted)
    |       +-- Audio.play() (if sound enabled)
    |
    +-- cleanup() --> clears timers on unmount
```

---

## 9. Project Structure

```
src/
├── App.tsx                              # Root: Router for landing vs editor
├── main.tsx                             # Entry point, Syncfusion license registration
├── index.css                            # Global styles, CSS variables, Syncfusion theme imports
│
├── pages/
│   ├── LandingPage.tsx                  # Pre-editor page (upload/create, like DOCX landing)
│   └── EditorPage.tsx                   # Main 5-zone editor layout
│
├── components/
│   ├── layout/
│   │   ├── TitleBar.tsx                 # Zone 1: Blue bar with back, name, export, print
│   │   ├── TitleBar.module.css
│   │   ├── Ribbon.tsx                   # Zone 2: Tab row + context-sensitive tool strip
│   │   ├── Ribbon.module.css
│   │   ├── MainCanvas.tsx               # Zone 3: Gray bg + white scheduler surface
│   │   ├── MainCanvas.module.css
│   │   ├── StatusBar.tsx                # Zone 4: Stats + indicators
│   │   ├── StatusBar.module.css
│   │   ├── PromoBanner.tsx              # Zone 5: SDK promo (dismissible)
│   │   └── PromoBanner.module.css
│   │
│   ├── ribbon-tabs/
│   │   ├── FileTab.tsx                  # File menu: New, Open, Save, Export, Print, Clear
│   │   ├── ScheduleTab.tsx              # Navigation, date range, location filter, views
│   │   ├── EmployeesTab.tsx             # THE ONE PLACE: Add/Edit/Delete employees
│   │   ├── EmployeesTab.module.css
│   │   ├── EmployeeCard.tsx             # Inline employee card with expand/edit
│   │   ├── EmployeeForm.tsx             # Shared form used ONLY inside EmployeesTab
│   │   ├── RolesTab.tsx                 # THE ONE PLACE: Add/Edit/Delete roles
│   │   ├── RolesTab.module.css
│   │   ├── RoleItem.tsx                 # Inline role item
│   │   ├── RoleForm.tsx                 # Shared form used ONLY inside RolesTab
│   │   ├── LocationsTab.tsx             # THE ONE PLACE: Add/Edit/Delete locations
│   │   ├── LocationsTab.module.css
│   │   ├── LocationItem.tsx             # Inline location item
│   │   ├── LocationForm.tsx             # Shared form used ONLY inside LocationsTab
│   │   ├── ViewTab.tsx                  # View config: views, time scale, work hours, color
│   │   └── SettingsTab.tsx              # All settings: date, notifications, Google, data
│   │
│   ├── scheduler/
│   │   ├── SchedulerCanvas.tsx          # Syncfusion ScheduleComponent wrapper
│   │   ├── SchedulerCanvas.module.css
│   │   ├── ShiftEditorTemplate.tsx      # Custom editor template for shift CRUD
│   │   ├── QuickInfoTemplate.tsx        # Shift click popup
│   │   ├── EventTemplate.tsx            # Custom shift card rendering
│   │   ├── CellTemplate.tsx             # Custom empty cell rendering
│   │   ├── DateHeaderTemplate.tsx       # Day column header with stats
│   │   └── ContextMenuConfig.tsx        # Right-click menu setup
│   │
│   ├── google-calendar/
│   │   ├── GoogleConnectButton.tsx      # OAuth trigger button (in SettingsTab)
│   │   ├── GoogleCalendarPanel.tsx      # Sync settings (in SettingsTab)
│   │   └── GoogleEventRenderer.tsx      # Visual style for Google events on canvas
│   │
│   ├── reminders/
│   │   ├── ReminderField.tsx            # Dropdown in shift editor (None/5min/15min/...)
│   │   ├── ToastNotifications.tsx       # Syncfusion Toast container
│   │   └── NotificationDropdown.tsx     # Bell icon dropdown in status bar
│   │
│   ├── export/
│   │   ├── ExportDropdown.tsx           # Export button dropdown (JSON/Excel/ICS/Print)
│   │   └── ImportDialog.tsx             # File upload dialog (JSON/ICS)
│   │
│   └── shared/
│       ├── EmptyState.tsx               # Points user to correct ribbon tab (not duplicate form)
│       ├── ColorPalette.tsx             # Reusable color picker (same palette as CrewHR)
│       ├── ConfirmDialog.tsx            # Delete confirmation
│       └── QuickTimeButtons.tsx         # AM/PM toggle + 9:00/12:00/1:00/5:00/6:00 buttons
│
├── services/
│   ├── StorageService.ts               # localStorage + IndexedDB abstraction
│   ├── GoogleCalendarService.ts        # Google Calendar API v3 integration
│   ├── ReminderService.ts              # Timer-based reminder engine
│   ├── ConflictDetector.ts             # Overlap + rest time + overtime detection
│   ├── CostCalculator.ts              # (hours - break) * wage computation
│   └── DataTransformer.ts             # JSON/Excel/ICS format conversion
│
├── store/
│   ├── index.ts                        # Zustand store setup with localStorage middleware
│   ├── employeeStore.ts                # Employee state (SINGLE SOURCE)
│   ├── roleStore.ts                    # Role state (SINGLE SOURCE)
│   ├── locationStore.ts                # Location state (SINGLE SOURCE)
│   ├── shiftStore.ts                   # Shift/event state
│   ├── settingsStore.ts                # All app settings
│   ├── uiStore.ts                      # Active tab, panel state, promo dismissed
│   ├── notificationStore.ts            # Notification queue
│   └── googleCalendarStore.ts          # Google auth + sync state
│
├── models/
│   ├── Employee.ts
│   ├── Role.ts
│   ├── Location.ts
│   ├── Shift.ts                        # Syncfusion-compatible event interface
│   ├── Reminder.ts
│   ├── Settings.ts
│   └── Notification.ts
│
├── hooks/
│   ├── useSchedulerConfig.ts           # Builds Syncfusion config from stores
│   ├── useGoogleCalendar.ts            # Google Calendar connection hook
│   ├── useReminders.ts                 # Reminder scheduling hook
│   ├── useConflicts.ts                 # Real-time conflict checking
│   ├── useCostSummary.ts              # Aggregate cost for status bar
│   ├── useAutoSave.ts                  # Debounced localStorage persistence
│   └── useRibbonTab.ts                # Active tab + tool strip management
│
├── utils/
│   ├── dateUtils.ts
│   ├── colorUtils.ts
│   ├── validationUtils.ts
│   ├── exportUtils.ts
│   └── constants.ts                    # Colors, default settings, template shifts
│
└── types/
    ├── syncfusion.d.ts
    └── google-calendar.d.ts
```

---

## 10. Implementation Phases

### Phase 1: Page Shell & Foundation (Week 1)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 1.1 | Project scaffolding | React + Vite + TypeScript + Syncfusion packages + license | Critical |
| 1.2 | CSS variables & theme | All design tokens from Section 5, Syncfusion theme import | Critical |
| 1.3 | TitleBar component | Blue bar, back arrow, editable name, export/print buttons | Critical |
| 1.4 | Ribbon component | Tab row with 7 tabs, active tab underline, "Powered by" link | Critical |
| 1.5 | MainCanvas component | Gray bg, white surface with shadow, fill remaining height | Critical |
| 1.6 | StatusBar component | Stats display, fixed bottom | Critical |
| 1.7 | PromoBanner component | SDK promo, dismissible | Medium |
| 1.8 | EditorPage layout | Assemble all 5 zones into full-viewport layout | Critical |
| 1.9 | LandingPage | Upload/Create buttons (mirror DOCX editor landing) | High |
| 1.10 | Data models | TypeScript interfaces for Employee, Role, Location, Shift, Settings | Critical |
| 1.11 | Zustand stores | All 8 stores with localStorage middleware | Critical |

### Phase 2: Entity Management - Single Source (Week 2)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 2.1 | EmployeesTab | Add/Edit/Delete employees, inline card list, search, sort | Critical |
| 2.2 | EmployeeForm | Name, color palette, roles multi-select, wage, hours, rest | Critical |
| 2.3 | EmployeeCard | Color avatar, name, role badges, hours summary, expand/edit | Critical |
| 2.4 | RolesTab | Add/Edit/Delete roles, inline list | Critical |
| 2.5 | RoleForm | Name, default rate, color | Critical |
| 2.6 | LocationsTab | Add/Edit/Delete locations, inline list | Critical |
| 2.7 | LocationForm | Name, address, operating hours | Critical |
| 2.8 | EmptyState component | "Go to [Tab] to manage [entities]" - NO duplicate forms | High |

### Phase 3: Scheduler Core (Week 3-4)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 3.1 | SchedulerCanvas | Syncfusion ScheduleComponent setup, resource mapping | Critical |
| 3.2 | ScheduleTab toolbar | Navigation, date range, location filter, view switcher | Critical |
| 3.3 | All 8 views | Day, Week, WorkWeek, Month, Timeline, TimelineWeek, Agenda, Year | Critical |
| 3.4 | ShiftEditorTemplate | Full custom editor matching CrewHR fields + recurrence + reminder | Critical |
| 3.5 | QuickInfoTemplate | Shift click popup with summary + actions | High |
| 3.6 | EventTemplate | Custom shift card with color, time, role badge | High |
| 3.7 | Resource grouping | Group by Employee/Role/Location via ViewTab | High |
| 3.8 | Drag & drop | Built-in + external (employee from EmployeesTab) | High |
| 3.9 | Recurring shifts | RecurrenceEditor in ShiftEditorTemplate | High |
| 3.10 | ConflictDetector | Overlap detection, rest time validation, overtime check | High |
| 3.11 | CostCalculator | Per-shift + aggregate cost in status bar | Medium |
| 3.12 | ContextMenu | Right-click: Edit, Copy, Delete, Copy to Next Week, Set Recurring | Medium |
| 3.13 | ViewTab | Time scale, work hours, weekends, row height, color-by config | Medium |

### Phase 4: Google Calendar Integration (Week 5)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 4.1 | GoogleCalendarService | OAuth2 PKCE + Calendar API v3 CRUD | High |
| 4.2 | GoogleConnectButton | In SettingsTab, triggers auth flow | High |
| 4.3 | GoogleCalendarPanel | Calendar selection, sync direction, interval | High |
| 4.4 | Google event import | Fetch events, merge into dataSource as read-only | High |
| 4.5 | GoogleEventRenderer | Visual differentiation (dashed border, gray bg, icon) | Medium |
| 4.6 | Shift export to Google | Push local shifts to Google Calendar | Medium |
| 4.7 | Conflict with Google events | Warn when scheduling over Google events | Medium |
| 4.8 | Status bar sync indicator | "Google: Synced" / "Google: Syncing..." / "Google: Error" | Medium |

### Phase 5: Reminders & Notifications (Week 5-6)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 5.1 | ReminderService | Timer-based engine, scans upcoming shifts | High |
| 5.2 | ReminderField | Dropdown in shift editor (None/5min/15min/30min/1hr/1day) | High |
| 5.3 | ToastNotifications | Syncfusion Toast, top-right, auto-dismiss 10s | High |
| 5.4 | Browser Push Notifications | Notification API with permission request | High |
| 5.5 | System alerts | Overtime, conflict, understaffing badges in status bar | Medium |
| 5.6 | NotificationDropdown | Bell icon in status bar + notification list | Medium |
| 5.7 | SettingsTab notification config | Toggle switches for each alert type + default reminder | Medium |

### Phase 6: Export, Import & File Tab (Week 6)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 6.1 | FileTab menu | New, Open, Save, Export submenu, Print, Clear, Load Test Data | High |
| 6.2 | JSON import/export | Full schedule data serialization | High |
| 6.3 | ExportDropdown (title bar) | JSON / Excel / ICS / Print | High |
| 6.4 | Excel export | Syncfusion ExcelExport module | High |
| 6.5 | ICS/iCal export | Syncfusion CalendarExport module | Medium |
| 6.6 | Print | Syncfusion Print module, optimized layout | Medium |
| 6.7 | ImportDialog | File upload handler for JSON and ICS | Medium |
| 6.8 | Test data generator | 8 employees, 5 roles, 2 locations, 30+ shifts (like CrewHR demo) | Medium |

### Phase 7: Polish & Advanced (Week 7-8)

| # | Task | Details | Priority |
|---|------|---------|----------|
| 7.1 | Shift templates | Save/load common shift patterns | Medium |
| 7.2 | Copy/paste week | Syncfusion clipboard module | Medium |
| 7.3 | Block events | Holidays, unavailability | Medium |
| 7.4 | Virtual scrolling | For 50+ employee teams | Medium |
| 7.5 | Keyboard shortcuts | D/W/M/T/A for views, Ctrl+N new shift, Del delete | Low |
| 7.6 | SettingsTab complete | All remaining settings fields | Medium |
| 7.7 | Responsive adaptation | Ribbon collapses to hamburger on mobile | Medium |
| 7.8 | Performance audit | Bundle size, lazy loading, memoization | Medium |
| 7.9 | Onboarding | First-run tooltip guide pointing to each ribbon tab | Low |

---

## 11. Component Architecture

### 11.1 Single Source Enforcement

```
HOW ENTITIES FLOW (NO DUPLICATION):

EmployeesTab (Ribbon Tab 3)          <-- THE ONLY PLACE to add/edit employees
    |
    v
employeeStore (Zustand)              <-- SINGLE SOURCE OF TRUTH
    |
    +---> SchedulerCanvas            (reads employees as resources)
    +---> ShiftEditorTemplate        (reads employee list for dropdown)
    +---> StatusBar                  (reads employee count + hours)
    +---> ConflictDetector           (reads constraints)
    +---> CostCalculator             (reads hourly wages)

RolesTab (Ribbon Tab 4)              <-- THE ONLY PLACE to add/edit roles
    |
    v
roleStore (Zustand)                  <-- SINGLE SOURCE OF TRUTH
    +---> EmployeeForm               (reads roles for multi-select assignment)
    +---> ShiftEditorTemplate        (reads roles for dropdown)
    +---> EventTemplate              (reads role colors for shift cards)

LocationsTab (Ribbon Tab 5)          <-- THE ONLY PLACE to add/edit locations
    |
    v
locationStore (Zustand)              <-- SINGLE SOURCE OF TRUTH
    +---> ScheduleTab toolbar        (reads locations for filter dropdown)
    +---> ShiftEditorTemplate        (reads locations for dropdown)
```

### 11.2 Empty State Pattern (No Duplication)

```tsx
// When scheduler has no employees, show this INSTEAD of duplicate "Add Employee" button:
<EmptyState
  icon="people"
  title="No employees yet"
  message="Switch to the Employees tab to add your team members."
  action={{ label: "Go to Employees", onClick: () => setActiveTab('employees') }}
/>
// This navigates to the EmployeesTab - it does NOT open a duplicate form
```

### 11.3 EditorPage Layout Assembly

```tsx
// EditorPage.tsx - The 5-zone layout matching DOCX Editor exactly
const EditorPage = () => (
  <div className="editor-page">
    {/* Zone 1: 40px, blue #2382F7 */}
    <TitleBar
      name={scheduleName}
      onNameChange={setScheduleName}
      onBack={() => navigate('/')}
      onImport={handleImport}
      onExport={handleExport}
      onPrint={handlePrint}
    />

    {/* Zone 2: ~80px total (36px tabs + 44px toolbar) */}
    <Ribbon activeTab={activeTab} onTabChange={setActiveTab}>
      <FileTab />
      <ScheduleTab />
      <EmployeesTab />     {/* THE one place for employees */}
      <RolesTab />         {/* THE one place for roles */}
      <LocationsTab />     {/* THE one place for locations */}
      <ViewTab />
      <SettingsTab />
    </Ribbon>

    {/* Zone 3: Fills remaining height, gray bg */}
    <MainCanvas>
      <SchedulerCanvas />   {/* Syncfusion ScheduleComponent */}
    </MainCanvas>

    {/* Zone 4: 32px, white, fixed bottom */}
    <StatusBar
      shifts={totalShifts}
      hours={totalHours}
      cost={totalCost}
      conflicts={conflictCount}
      googleStatus={googleSyncStatus}
      remindersActive={remindersOn}
    />

    {/* Zone 5: 50px, white, dismissible */}
    {!promoDismissed && <PromoBanner onDismiss={() => setPromoDismissed(true)} />}

    {/* Floating: Toast notifications */}
    <ToastNotifications />
  </div>
);
```

---

## 12. Data Models

### 12.1 Employee

```typescript
interface Employee {
  id: string;
  name: string;
  color: string;                     // From 17-color palette (matching CrewHR)
  roleIds: string[];                 // Multi-select from roleStore
  hourlyWage: number;
  maxHoursPerWeek: number;           // Default: 40
  minHoursBetweenShifts: number;     // Default: 8
  isActive: boolean;
  createdAt: string;
}
```

### 12.2 Role

```typescript
interface Role {
  id: string;
  name: string;                      // "Manager", "Server", "Head Chef", etc.
  defaultHourlyRate: number;         // Overridden by employee's wage
  color: string;                     // From 12-color palette
  isActive: boolean;
}
```

### 12.3 Location

```typescript
interface Location {
  id: string;
  name: string;                      // "Main Location", "Downtown Branch"
  address?: string;
  operatingHours?: { start: string; end: string };
  isActive: boolean;
}
```

### 12.4 Shift (Syncfusion Event Compatible)

```typescript
interface Shift {
  // Syncfusion required fields
  Id: string;
  Subject: string;                   // Auto: "{Role} - {Employee}" e.g. "Manager - Sarah Johnson"
  StartTime: Date;
  EndTime: Date;
  IsAllDay: boolean;
  RecurrenceRule?: string;           // Syncfusion RRULE string
  RecurrenceException?: string;
  RecurrenceID?: string;

  // Custom fields
  EmployeeId: string;                // Maps to Resource
  RoleId: string;
  LocationId: string;
  BreakMinutes: number;              // Default: 30
  Notes?: string;
  CostEstimate: number;             // Auto: (duration - break) * wage
  ReminderMinutes?: number;         // null = no reminder, 15/30/60/etc.

  // Google Calendar fields
  IsGoogleEvent: boolean;           // true = imported from Google
  GoogleEventId?: string;
  IsReadonly: boolean;              // true for Google events
  Color?: string;                   // Override for role-based coloring
}
```

### 12.5 App Settings

```typescript
interface AppSettings {
  // Date & Time
  timeFormat: '12h' | '24h';
  weekStartDay: 0 | 1 | 6;
  timezone: string;

  // Calendar Display
  defaultView: 'Day' | 'Week' | 'WorkWeek' | 'Month' | 'TimelineDay' | 'Agenda' | 'Year';
  workingHoursStart: string;         // "08:00"
  workingHoursEnd: string;           // "18:00"
  workingDays: number[];             // [1,2,3,4,5] = Mon-Fri
  timeScaleInterval: 15 | 30 | 60;
  showWeekends: boolean;
  rowHeight: 'compact' | 'comfortable';
  colorScheme: 'employee' | 'role' | 'location';

  // Notifications
  showConflictWarnings: boolean;
  showOvertimeWarnings: boolean;
  showUnderstaffingAlerts: boolean;
  defaultReminderMinutes: number | null;
  enableBrowserNotifications: boolean;
  enableSoundAlerts: boolean;

  // Google Calendar
  googleConnected: boolean;
  googleCalendarId?: string;
  syncDirection: 'import' | 'export' | 'both';
  syncIntervalMinutes: number;

  // UI
  promoBannerDismissed: boolean;
  scheduleName: string;
}
```

---

## 13. State Management Design

### Zustand with localStorage Middleware

```typescript
// store/employeeStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface EmployeeStore {
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getActiveEmployees: () => Employee[];
  getEmployeesByRole: (roleId: string) => Employee[];
}

export const useEmployeeStore = create<EmployeeStore>()(
  persist(
    (set, get) => ({
      employees: [],
      addEmployee: (emp) => set((state) => ({
        employees: [...state.employees, { ...emp, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]
      })),
      updateEmployee: (id, updates) => set((state) => ({
        employees: state.employees.map(e => e.id === id ? { ...e, ...updates } : e)
      })),
      deleteEmployee: (id) => set((state) => ({
        employees: state.employees.filter(e => e.id !== id)
      })),
      getActiveEmployees: () => get().employees.filter(e => e.isActive),
      getEmployeesByRole: (roleId) => get().employees.filter(e => e.roleIds.includes(roleId)),
    }),
    { name: 'scheduler-employees' }
  )
);

// Same pattern for: useRoleStore, useLocationStore, useShiftStore,
// useSettingsStore, useNotificationStore, useGoogleCalendarStore, useUiStore
```

---

## 14. Landing Page (Pre-Editor)

### Mirror the DOCX Editor Landing Page Pattern

The Syncfusion DOCX Editor has a landing page at `/free-tools/online-docx-editor/` with:
- Hero section with title + description
- [Upload a File] button + "or drop file here"
- [Create New Document] button
- Below-fold: How it works (3 steps), Key Features, SDK promo

**Our Landing Page Equivalent:**

```
+============================================================================+
| HERO SECTION                                                                |
|                                                                             |
|   Free Online Employee Scheduler                                           |
|   Create, manage, and share employee schedules for free.                   |
|   Drag-and-drop shifts, track costs, sync with Google Calendar.            |
|                                                                             |
|   [Upload Schedule File]  or drop JSON/ICS file here                       |
|   [Create New Schedule]                                                     |
|                                                                             |
+============================================================================+
| HOW IT WORKS (3 steps)                                                      |
|  1. Add Employees & Roles                                                  |
|  2. Create and Assign Shifts                                               |
|  3. Export, Print, or Sync with Google Calendar                            |
+============================================================================+
| KEY FEATURES                                                                |
|  - Multiple calendar views (Day, Week, Month, Timeline, Agenda, Year)      |
|  - Drag & drop shift management                                           |
|  - Google Calendar integration                                             |
|  - Reminders & notifications                                               |
|  - Recurring shifts                                                        |
|  - Excel, ICS, PDF export                                                  |
|  - Labor cost tracking                                                     |
|  - Conflict detection                                                      |
+============================================================================+
| PROMO: Want pro scheduling in your app?                                    |
| [Start Free Trial ->] [View Demos]                                         |
+============================================================================+
```

Clicking [Create New Schedule] navigates to the EditorPage (5-zone layout).

---

## Summary: How This Differs from CrewHR

| # | Problem in CrewHR | Our Solution |
|---|-------------------|-------------|
| 1 | "Add Employee" in 3 places | ONE place: Employees ribbon tab only |
| 2 | "Add Role" in 3 places | ONE place: Roles ribbon tab only |
| 3 | "Add Location" in 3 places | ONE place: Locations ribbon tab only |
| 4 | Custom-built grid | Syncfusion ScheduleComponent (35 features) |
| 5 | 3 views only | 8+ views (Day, Week, WorkWeek, Month, Timeline, Agenda, Year) |
| 6 | No recurring shifts | Syncfusion RecurrenceEditor built-in |
| 7 | No Google Calendar | Full OAuth2 + Calendar API v3 integration |
| 8 | No reminders | Toast + Browser Push + Sound notifications |
| 9 | JSON export only | JSON + Excel + ICS + Print + PDF |
| 10 | Modal-heavy UX | Ribbon tabs with inline management panels |
| 11 | Generic white layout | Exact Syncfusion DOCX Editor theme (blue title bar, ribbon, gray canvas) |
| 12 | No status bar | Live stats: shifts, hours, cost, conflicts, sync status |
| 13 | No landing page | DOCX-style landing with upload + create |
| 14 | No context menu | Right-click: Edit, Copy, Delete, Recurring, Move |
| 15 | No keyboard shortcuts | Full keyboard navigation |

---

*Generated: March 2026 | Agent: Claude | Target: Syncfusion EJ2 React Scheduler*
*Layout Reference: Syncfusion Free Online DOCX Editor (Create New Document view)*
