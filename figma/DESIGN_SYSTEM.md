# Hope App - Design System

This document outlines the design tokens and components required to recreate the Hope application in Figma.

## 1. Colors

The application supports both Light and Dark modes.

### Palette

| Token Name | Light Mode Value | Dark Mode Value | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#ffffff` | `#0f172a` | Main screen background |
| **Card** | `#f8fafc` | `#1e293b` | Cards, Sheets, Containers |
| **Subtle** | `#e6e9ee` | `#27272A` | Secondary backgrounds, Input backgrounds |
| **Primary** | `#2563eb` | `#4F46E5` | Primary buttons, Active states, Links |
| **Text (Main)** | `#000000` | `#ffffff` | Headings, Body text |
| **Muted** | `#6b7280` | `#64748b` | Subtitles, Placeholders, Inactive text |
| **Overlay** | `rgba(0,0,0,0.04)` | `rgba(255,255,255,0.06)` | Modal overlays |
| **Nav Background**| `#ffffff` | `#1e293b` | Bottom Navigation Bar |
| **Nav Active** | `#2563eb` | `#4F46E5` | Active Tab Icon/Text |
| **Nav Inactive** | `#9ca3af` | `#64748b` | Inactive Tab Icon/Text |
| **On Primary** | `#ffffff` | `#ffffff` | Text on Primary Button |
| **Danger** | `#f43f5e` | `#f43f5e` | Delete actions, Errors |

### Priority Colors
| Priority | Color |
| :--- | :--- |
| **Low** | `#f59e0b` (Amber) |
| **Medium** | `#4F46E5` (Indigo) |
| **High** | `#ef4444` (Red) |

### Typography
*   **Font Family**:
    *   **Body/UI**: `Inter` (System/Default).
    *   **Headings**: `Poppins` (Used in Welcome/Auth Titles).
*   **Styles** (from `ThemedText`):
    *   **Title**: 32px / 32px Line Height / Bold.
    *   **Subtitle**: 20px / Default Line Height / Bold.
    *   **Default SemiBold**: 16px / 24px Line Height / 600 (SemiBold).
    *   **Default**: 16px / 24px Line Height / 400 (Regular).
    *   **Link**: 16px / 30px Line Height / Color `#0a7ea4`.
    *   **Welcome Title**: 28px / 700 / `Poppins`.

### Layout Containers
*   **SafeAreaView**: Standard root container.
*   **ThemedView**: Base background container using `background` token.

## 3. Icons

*   **Library**: `Ionicons` (Primary), `Feather`, `MaterialCommunityIcons`
*   **Size**: Standard icon size is 24px.
*   **Styles**: Outline icons for inactive state, Filled icons for active state (Bottom Nav).

## 4. Components

### Buttons
*   **Primary Button**:
    *   Height: 48px - 56px
    *   Radius: 12px
    *   Background: `Primary`
    *   Text: `On Primary`, Bold, Centered
*   **Ghost Button**:
    *   Background: Transparent or low opacity Primary (`rgba(82,71,235,0.1)`)
    *   Text: `Primary` color
*   **Icon Button**:
    *   Used in headers or lists (e.g., Back arrow, Add button).

### Inputs
*   **Text Field**:
    *   Height: 56px
    *   Background: `Subtle`
    *   Radius: 12px
    *   Padding: 16px
    *   Placeholder Color: `Muted`
    *   Text Color: `Text`

### Cards
*   **Standard Card**:
    *   Background: `Card`
    *   Radius: 24px (Large cards) or 12px (Small items)
    *   Shadow: Minimal or none (Flat design)

#### Navigation Bar (Bottom)
*   **Height**: 72px.
*   **Border Top**: 1px solid `Subtle`.
*   **Background**: `NavBg` (Theme dependent).
*   **Items**:
    *   **Icons**: 24px (`Ionicons`).
    *   **Labels**: 12px, Weight 500 (Inactive) / Bold (Active).
    *   **States**:
        *   **Active**: Color `NavActive`, Label Bold.
        *   **Inactive**: Color `NavInactive`.
*   **Z-Index**: 10.

### Progress Ring
*   **Sizes**:
    *   **Home Screen**: 120px (Stroke 10px).
    *   **Analytics Screen**: 160px (Stroke 14px).
*   **Colors**:
    *   **Track**: `Subtle`.
    *   **Progress**: `Primary`.
*   **Animation**: 600ms ease-in-out.

#### Undo Circle
*   **Size**: ~60px (implied from padding/icon).
*   **Position**: Absolute, Left 24px, Bottom 88px (Above Nav Bar).
*   **Style**:
    *   **Shape**: Circle.
    *   **Icon**: `arrow-undo` (Size 28).
    *   **Text**: Countdown timer.
    *   **Color**: `Primary` (Icon/Text), `Card` (Background).

### Status Bubble (History Screen)
*   **Size**: 36x36px.
*   **Shape**: Rounded Rectangle (Radius 10px).
*   **Border**: 1px Solid.
*   **Content**: Icon (20px) centered.

### Pills / Filter Tabs
*   **Background**: `Subtle` (Inactive) / `Primary` (Active).
*   **Radius**: Fully rounded (Capsule).
*   **Padding**: Horizontal 12px, Vertical 6px.
*   **Text**: Small, `Text` color (Inactive) / `On Primary` (Active).

### Date/Day Selector (Planner)
*   **Item Size**: Width ~88px.
*   **Shape**: Capsule (Rounded 999px).
*   **Padding**: Horizontal 16px, Vertical 10px.
*   **Typography**:
    *   Label (Day Name): 14px, SemiBold.
    *   Date: 12px, Regular/Bold.

### Priority Selector
*   **Layout**: Horizontal Row.
*   **Item**: Rounded Button (Radius 12px).
*   **Border**: 1px Solid.
*   **States**:
    *   **Inactive**: Border Color `#27272A`.
    *   **Active**: Border & Background (with opacity) matches Priority Color.

### Floating Action Button (FAB)
*   **Size**: 64x64px.
*   **Shape**: Circle.
*   **Icon**: 32px.
*   **Shadow**: Elevation 8, Shadow Offset 0px 4px.
*   **Position**: Absolute, Bottom 88px, Right 24px.

