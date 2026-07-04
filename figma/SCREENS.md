# Hope App - Screen Specifications

This document details the layout and content of each screen in the application.

## 1. Onboarding Flow

### 1.1 Welcome Screen (`/welcome`)
*   **Layout**: `SafeAreaView` > Column (Flex Grow).
*   **Illustration**:
    *   **Container**: 320x192px Card (Radius 24).
    *   **Image**: `landingpage.jpg` (Contain).
*   **Text**:
    *   **Title**: "Achieve Your Goals, Every Day." (28px, `Poppins`, Bold).
    *   **Subtitle**: "Your Daily To-Do Transformed into Success." (16px, Muted).
*   **Actions**:
    *   **Primary Button**: "Create an Account" (Radius 12, Padding 14).
    *   **Ghost Button**: "Log In" (Primary Text, Low Opacity Primary Bg).
*   **Footer**: Legal text with links.

### 1.2 Login Screen (`/login`)
*   **Layout**: ScrollView with KeyboardAvoidingView.
*   **Header**: None (Back navigation assumed if stack).
*   **Content**:
    *   **Title**: "Welcome Back!" (Poppins, 32px, Bold, Centered).
    *   **Form**:
        *   **Email Input**: Label "Email Address", Placeholder "Enter your email".
        *   **Password Input**: Label "Password", Placeholder "Enter your password", Eye icon toggle.
    *   **Forgot Password**: Link "Forgot Password?" aligned right.
    *   **Action**: "Log In" Button (Primary).
    *   **Footer**: "Don't have an account? Sign Up" link.

### 1.3 Signup Screen (`/signup`)
*   **Layout**: Similar to Login.
*   **Content**:
    *   **Title**: "Create Your Account" (Poppins, 32px, Bold).
    *   **Form**:
        *   **Name Input**: Label "Full Name".
        *   **Email Input**: Label "Email Address".
        *   **Password Input**: Label "Password".
    *   **Checkbox**: "I agree to the Terms & Privacy Policy".
    *   **Action**: "Agree and Create Account" Button.
    *   **Footer**: "Already have an account? Log In" link.

---

## 2. Main App (Tab Navigation)

The main app uses a Bottom Navigation Bar with 4 tabs: Home, Add, Tasks (Planner), Profile.

### 2.1 Home Screen (`/home`)
*   **Header**:
    *   **Left**: "Hello, [User Name]" (Large) + Current Date (Muted).
    *   **Right**: Progress Ring (120px) showing daily completion status.
*   **Content**:
    *   **Task List**: Vertical list of tasks for *today*.
    *   **Task Item**:
        *   Swipeable row.
        *   Checkbox (Left).
        *   Title & Subtitle (Time).
        *   Priority Indicator (Color dot/border).

### 2.2 Add Task (Modal/Sheet)
*   **Trigger**: "+" Tab in Bottom Bar.
*   **Type**: Modal / Bottom Sheet.
*   **Header**: Drag indicator, Title "Add New Task".
*   **Form**:
    *   **Title Input**: Large text, "What do you need to do?".
    *   **Description Input**: Multiline, "Description (optional)".
    *   **Date/Time Row**:
        *   Date Input (Calendar icon).
        *   Time Input (Clock icon).
    *   **Category**: Dropdown/Selection (Work, Study, Personal, etc.).
    *   **Priority**: Selection (Low, Medium, High).
*   **Actions**: "Save Task" Button.

### 2.3 Planner Screen (`/tasks`)
*   **Header**: None specific, integrated date strip.
*   **Date Strip**:
    *   Horizontal scrollable list of days (approx 90 days forward).
    *   Selected day is highlighted (Primary color).
*   **Content**:
    *   List of tasks filtered by the selected date.
    *   Visual style matches Home Screen task items.

### 2.4 Profile Screen (`/profile`)
*   **Header**: "Profile" (Large Title).
*   **Theme Toggle**: Row with label "Dark Mode" and Switch.
*   **Navigation Menu**:
    *   **Analytics**: Row item -> Navigates to Analytics Screen.
    *   **History**: Row item -> Navigates to History Screen.
*   **Account Actions**:
    *   **Log Out**: Button/Row (Danger color).
*   **Bottom Nav**: Visible.

### 2.5 History Screen (`/history`)
*   **Accessed Via**: Profile Screen.
*   **Header**:
    *   Back Button (if navigated from Profile).
    *   Title "History".
*   **Filter Tabs**: Horizontal ScrollView.
    *   **Tabs**: "All", "Completed", "Deleted" (Red).
    *   **Style**: Pills (Rounded). Active = Primary/Danger bg. Inactive = Subtle bg.
*   **Task List**:
    *   **Card**: Same as Home/Planner.
    *   **Status Bubble**: 36px Rounded Rect (Radius 10px). Icons: `check-circle`, `x-circle`, `clock`.
    *   **Actions**:
        *   **Restore**: If in "Deleted" tab.
        *   **Duplicate**: "Duplicate Today", "Duplicate Next Day" (Pill buttons).

### 2.6 Analytics Screen (`/analytics`)
*   **Accessed Via**: Profile Screen.
*   **Header**: Title "Analytics".
*   **Time Filter**: Segmented Control (Day | Week | Month).
*   **Charts**:
    *   **Progress Ring**: Large (160px), Stroke 14px. Center text: "X%".
    *   **Stats Grid**: Completed Tasks, Completion Rate, Current Streak.

### 2.7 Forgot Password Screen (`/forgot-password`)
*   **Layout**: ScrollView with KeyboardAvoidingView.
*   **Step 1: Verify Identity**:
    *   Title: "Verify Identity".
    *   Content: Explanation text.
    *   Action: "Verify with Biometrics" (FaceID/TouchID) or Device Passcode.
*   **Step 2: Reset Password**:
    *   Form:
        *   Email Input.
        *   New Password Input.
        *   Confirm Password Input.
    *   Action: "Reset Password" Button.

### 2.8 Signup Screen (`/signup`)
*   **Layout**: Vertical Stack, Centered.
*   **Header**: "Create Your Account" (Large Title).
*   **Form**:
    *   **Full Name**: Input Field.
    *   **Email Address**: Input Field.
    *   **Password**: Input Field (Secure).
    *   **Agreement**: Checkbox + "I agree to the Terms & Privacy Policy".
*   **Actions**:
    *   **Submit**: "Agree and Create Account" (Primary Button).
    *   **Login Link**: "Already have an account? Log In".

### 2.8 Planner Screen (`/planner` - Tasks Tab)
*   **Header**: "Planner" (Title).
*   **Date Selector**:
    *   Horizontal Scroll.
    *   **Item**: Pill shape (Capsule).
    *   **Content**: Day Name (Top), Date Number (Bottom).
    *   **State**: Active (Primary bg, White text) / Inactive (Card bg, Text color).
*   **Task List**:
    *   Vertical List.
    *   **Task Item**: Swipeable (Right swipe to delete).
    *   **Content**: Status Dot, Title, Subtitle (Time), Checkbox.
*   **Floating Action Button (FAB)**:
    *   Bottom Right.
    *   Icon: "+" (Add).
    *   Action: Opens Add Planned Task Modal.

### 2.10 Add Task Screen (Modal/Sheet)
*   **Type**: Bottom Sheet / Overlay.
*   **Header**: "Add New Task".
*   **Inputs**:
    *   **Title**: Input (Placeholder "What do you need to do?").
    *   **Description**: Multiline Input.
    *   **Date/Time Row**:
        *   Date Input (with Calendar Icon).
        *   Time Input (with Clock Icon).
    *   **Category**: Input.
    *   **Priority**: Row of 3 Buttons (Low, Medium, High). Active state highlights with color.
*   **Actions**:
    *   **Save**: "Save Task" (Primary Button, Full Width).

### 2.11 Generic Modal (`/modal`)
*   **Content**: "This is a modal".
*   **Action**: "Go to home screen" link.

## 3. Navigation Structure
*   **Tab Bar (Custom)**:
    *   **Height**: 72px.
    *   **Items**: Home, Add, Tasks (Planner), Profile.
    *   **Icons**:
        *   Home: `home-outline` / `home`.
        *   Add: `add-outline` / `add`.
        *   Tasks: `calendar-outline` / `calendar`.
        *   Profile: `person-outline` / `person`.
    *   **Label**: 12px, Inter, Medium (Inactive) / Bold (Active).

