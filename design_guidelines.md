# Design Guidelines: Nutrition Label Analysis App

## Architecture Decisions

### Authentication
**No authentication required** - This is a single-user utility app with local data storage.

**Profile/Settings Screen Required:**
- User-customizable avatar (1 preset health-themed avatar: simple silhouette icon)
- Display name field (optional)
- **Critical user inputs:**
  - Age (number input)
  - Gender (selector: Male/Female/Other)
- App preferences:
  - Theme toggle (Light/Dark)
  - Unit preference (Metric/Imperial)
  - Language (Korean/English)

### Navigation
**Tab Navigation** (3 tabs, core action centered):
1. **History Tab** (left) - Past scans and saved results
2. **Scan Tab** (center) - Camera/upload for label capture *[Core Action]*
3. **Profile Tab** (right) - User info and settings

### Screen Specifications

#### 1. Scan Screen (Home/Core)
**Purpose:** Capture or upload supplement label photos

**Layout:**
- Transparent header with settings icon (right)
- Full-screen camera preview as main content
- Floating elements:
  - Large circular shutter button (center bottom)
  - Gallery upload button (bottom left)
  - Flash toggle (top right corner)
- Safe area insets: bottom = tabBarHeight + Spacing.xl, top = insets.top + Spacing.xl

**Components:**
- Camera view (react-native-vision-camera or expo-camera)
- Capture guide overlay (rectangle frame suggesting label placement)
- Floating action buttons with subtle shadows (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)

#### 2. Processing Screen (Modal)
**Purpose:** Show OCR processing status

**Layout:**
- Full-screen modal
- Center-aligned loading indicator
- Status text below indicator
- Cancel button (top left header)
- No tab bar (modal)
- Safe area insets: top = insets.top + Spacing.xl, bottom = insets.bottom + Spacing.xl

**Components:**
- Animated spinner
- Progress text ("Analyzing label...", "Extracting nutrients...")

#### 3. Results Screen (Stack)
**Purpose:** Display nutritional analysis results

**Layout:**
- Default navigation header with back button (left), share button (right)
- Scrollable main content
- Safe area insets: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components:**
- Summary card (top):
  - Large emoji-style indicators (✅⚠️🚫)
  - Count pills: "5 Adequate • 2 Deficient • 1 Excessive"
- Nutrient cards list (scrollable):
  - Each card shows: nutrient name, amount, unit, status badge, RDA comparison bar
  - Color-coded status indicators
- Medical disclaimer footer (always visible at bottom):
  - Small text with info icon
  - "This is not medical advice. Consult healthcare professionals."

#### 4. History Screen
**Purpose:** View past scan results

**Layout:**
- Default navigation header with title "History"
- Searchable list (pull-to-refresh enabled)
- Empty state when no history
- Safe area insets: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components:**
- Search bar (header component)
- List of result cards:
  - Date/time stamp
  - Product name (if detected)
  - Quick summary (3 nutrient counts)
  - Chevron right for navigation
- Empty state illustration with "No scans yet" message

#### 5. Profile Screen
**Purpose:** Manage user demographics and app settings

**Layout:**
- Default navigation header with title "Profile"
- Scrollable form
- Submit button below form (sticky at bottom)
- Safe area insets: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components:**
- Avatar picker (circular, centered at top)
- Text input: Display name
- Number input: Age (with +/- stepper)
- Segmented control: Gender
- Settings section:
  - Theme toggle switch
  - Unit preference selector
  - Language selector
- Save button (full-width, primary color)

## Design System

### Color Palette
**Healthcare-themed, clean, trustworthy:**
- Primary: `#4A90E2` (Calm blue - represents trust and health)
- Success/Adequate: `#5CB85C` (Green)
- Warning/Deficient: `#F0AD4E` (Amber)
- Danger/Excessive: `#D9534F` (Red)
- Background (Light): `#F8F9FA`
- Background (Dark): `#1A1A1A`
- Surface (Light): `#FFFFFF`
- Surface (Dark): `#2D2D2D`
- Text Primary: `#212529` (Light), `#F8F9FA` (Dark)
- Text Secondary: `#6C757D`
- Border: `#DEE2E6` (Light), `#404040` (Dark)

### Typography
- **Headers:** System Bold, 24-28px
- **Body:** System Regular, 16px
- **Labels:** System Medium, 14px
- **Captions:** System Regular, 12px
- **Nutrient Values:** System Semibold, 18px (emphasis on data)

### Visual Design
**Icons:**
- Use Feather icons from @expo/vector-icons
- Navigation: camera, clock, user
- Actions: upload, share, settings, trash
- Status: check-circle, alert-triangle, x-circle
- **NO emojis in production UI** (use icons instead)

**Touchable Feedback:**
- All buttons: opacity 0.7 on press
- Cards: scale 0.98 on press
- Tab bar icons: tint color change + subtle scale

**Shadows:**
- Floating buttons ONLY:
  - shadowOffset: {width: 0, height: 2}
  - shadowOpacity: 0.10
  - shadowRadius: 2
- Cards: No shadow (use border instead)
- Modals: Subtle elevation with shadow

**Spacing:**
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

### Critical Assets
**Generated Assets Required:**
1. **User Avatar Options (1 preset):**
   - Simple silhouette icon in circular frame
   - Health-themed color scheme (soft blue/green)
   - 128x128px minimum resolution

2. **Empty State Illustrations (2 needed):**
   - History empty state: Camera with magnifying glass
   - Error state: Broken label icon
   - Style: Line art, minimalist, matches color palette

3. **Camera Guide Overlay:**
   - Rectangle frame graphic
   - Dashed border suggesting label placement
   - Semi-transparent white/black based on theme

**Standard System Icons:** All other UI elements use Feather icons (search, camera, upload, share, settings, chevron-right, check-circle, alert-triangle, x-circle, info)

### Interaction Design
**Camera Flow:**
1. Tap shutter → Haptic feedback → Capture freeze-frame
2. Show preview modal with "Use Photo" / "Retake" options
3. On confirm → Navigate to Processing screen

**Results Interaction:**
- Tap nutrient card → Expand to show detailed RDA/UL info modal
- Swipe card left → Delete (with confirmation)
- Pull down on results → Dismiss to scan screen

**Form Validation:**
- Age: 1-120 range, show inline error for invalid input
- All required fields highlighted if empty on save attempt

### Accessibility
- Minimum touch target: 44x44pt
- Color-blind safe status indicators (use icons + color)
- Screen reader labels for all interactive elements
- High contrast mode support
- Dynamic type support (respect system font size)
- VoiceOver/TalkBack announcements for scan progress