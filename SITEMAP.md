# Application Sitemap

This document provides a detailed hierarchical view of the application's structure, navigation flows, and screen relationships.

## 🗺️ Navigation Structure

### 1. Entry Point
*   **Root (`/`)**: Automatically redirects to the **Welcome Screen** (`/welcome`).
    *   *File*: `app/index.tsx`

### 2. Onboarding Flow (Public)
These screens are accessible without authentication.

*   **Welcome Screen (`/welcome`)**
    *   *Purpose*: Landing page with app value proposition.
    *   *Actions*: Navigate to Login or Signup.
    *   *File*: `app/welcome/index.tsx`

*   **Login Screen (`/login`)**
    *   *Purpose*: User authentication.
    *   *Features*: Email/Password form, "Forgot Password?" link.
    *   *File*: `app/login/index.tsx`

*   **Signup Screen (`/signup`)**
    *   *Purpose*: New user registration.
    *   *Features*: Name, Email, Password creation.
    *   *File*: `app/signup/index.tsx`

*   **Forgot Password (`/forgot-password`)**
    *   *Purpose*: Account recovery.
    *   *Flow*: 
        1.  **Identity Verification**: Biometric/Device auth check.
        2.  **Reset Form**: Set new password.
    *   *File*: `app/forgot-password/index.tsx`

### 3. Main Application (Protected)
The core application experience, managed by a custom Tab Navigator.
*   *Route*: `app/(tabs)`
*   *Navigator*: `app/(tabs)/MainNavigator.tsx`

#### Primary Tabs (Bottom Navigation)
1.  **Home Tab**
    *   **Screen**: `HomeScreen`
    *   *File*: `app/(tabs)/HomeScreen.tsx`
    *   *Features*: Today's task list, Progress Ring, Quick Add input, Task actions (Complete, Delete).

2.  **Add Tab**
    *   **Screen**: `AddTaskScreen`
    *   *File*: `app/(tabs)/AddTaskScreen.tsx`
    *   *Behavior*: Acts as a full-screen modal within the tab view.
    *   *Features*: Detailed task creation (Title, Date, Time, Priority, Category).

3.  **Tasks Tab (Planner)**
    *   **Screen**: `PlannerScreen`
    *   *File*: `app/(tabs)/PlannerScreen.tsx`
    *   *Features*: Calendar view, Upcoming tasks, Date selection.

4.  **Profile Tab**
    *   **Screen**: `ProfileScreen`
    *   *File*: `app/(tabs)/ProfileScreen.tsx`
    *   *Features*: User info, Dark Mode toggle, Navigation to sub-screens.

#### Sub-Screens (Accessed via Profile)
These screens are nested within the Main Navigator but accessed via the Profile menu.

*   **Analytics**
    *   *Screen*: `AnalyticsScreen`
    *   *File*: `app/(tabs)/AnalyticsScreen.tsx`
    *   *Features*: Productivity charts, Completion rates, Streak tracking.

*   **History**
    *   *Screen*: `HistoryScreen`
    *   *File*: `app/(tabs)/HistoryScreen.tsx`
    *   *Features*: Filterable list (Completed/Deleted/All), Restore deleted tasks.

### 4. Components & Modals

*   **Undo Toast**
    *   *Component*: `UndoCircle`
    *   *File*: `components/ui/UndoCircle.tsx`
    *   *Usage*: Global floating button appearing after task deletion.

*   **Generic Modal (Template)**
    *   *File*: `app/modal.tsx`
    *   *Status*: *Template file (Currently unused in main flow).*

*   **Explore (Legacy)**
    *   *File*: `app/(tabs)/explore.tsx`
    *   *Status*: *Legacy/Unused file.*

## 📂 Directory Map

```text
app/
├── (tabs)/                 # Main App Logic
│   ├── _layout.tsx         # Renders MainNavigator
│   ├── MainNavigator.tsx   # Custom Tab/Stack Controller
│   ├── HomeScreen.tsx      # Dashboard
│   ├── AddTaskScreen.tsx   # Create Task
│   ├── PlannerScreen.tsx   # Calendar
│   ├── ProfileScreen.tsx   # Settings & Menu
│   ├── AnalyticsScreen.tsx # Stats
│   ├── HistoryScreen.tsx   # Archives
│   └── BottomNavBar.tsx    # Custom Tab Bar Component
├── welcome/                # Onboarding
├── login/                  # Auth
├── signup/                 # Auth
├── forgot-password/        # Auth
├── theme/                  # Theme Context
├── _layout.tsx             # Root Layout (Providers)
└── index.tsx               # Entry Redirect
```
