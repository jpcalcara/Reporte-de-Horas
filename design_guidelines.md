# Design Guidelines: Hours Tracking Report Application

## Design Approach: Carbon Design System

**Rationale**: This is a data-heavy, utility-focused productivity tool requiring clarity, efficiency, and quick information scanning during daily standups. Carbon Design System excels at enterprise data applications with its emphasis on information hierarchy and data visualization.

**Key Principles**:
- Information clarity over visual flair
- Fast scanning and decision-making
- Consistent data presentation
- Clear visual hierarchy for status indicators

---

## Typography

**Font Family**: IBM Plex Sans (via Google Fonts CDN)

**Hierarchy**:
- Page Title: text-2xl, font-semibold
- Section Headers: text-lg, font-medium
- Table Headers: text-sm, font-medium, uppercase tracking-wide
- Body/Data: text-base, font-normal
- Labels: text-sm, font-medium
- Small Meta: text-xs, font-normal

---

## Layout System

**Spacing Units**: Tailwind units of 2, 4, 6, and 8
- Component gaps: gap-4
- Section padding: p-6 to p-8
- Card spacing: space-y-6
- Table cell padding: px-4 py-3

**Container Structure**:
- Main container: max-w-7xl mx-auto px-6 py-8
- Card components: rounded-lg border with p-6
- Full-width tables within cards

---

## Component Library

### Header
- Application title with icon
- Minimal top bar with project name and user info (right-aligned)
- Height: h-16, border bottom

### Filter Panel
- Horizontal layout in a card at top of page
- Date range inputs side-by-side (from/to)
- "Apply Filters" button (primary action)
- "Clear" button (secondary/ghost style)
- Icon prefix for date inputs (calendar icon from Heroicons)

### Summary Cards Section
- Grid layout: grid-cols-1 md:grid-cols-3 gap-6
- Three metric cards: Total Hours, Active PMs, Missing Entries
- Each card: Large number display, label below, icon top-right
- Cards use subtle border, no background fills

### PM Summary Table
- Full-width responsive table
- Columns: PM Name, Total Hours, Last Entry Date, Status Badge, Actions
- Status badges: Small pills with icon indicators (checkmark for complete, alert for missing)
- Expandable rows (chevron icon indicates expand/collapse)
- Alternating row backgrounds for readability
- Sticky header on scroll

### Detail View (Expanded Rows)
- Nested table within expanded row
- Columns: Date, Project/Activity, Hours, Notes
- Indented appearance to show hierarchy
- Subtle background to distinguish from parent table
- Max-height with internal scroll if many entries

### Empty States
- Centered icon + message when no data
- Helpful text suggesting filter adjustment
- Icon from Heroicons (document-magnifying-glass)

### Loading States
- Skeleton loaders for table rows
- Pulse animation on data fetch

---

## Interactive Elements

**Buttons**:
- Primary: Solid style, medium size (px-4 py-2)
- Secondary: Outlined/ghost style
- Icon buttons: Square, padding p-2

**Form Inputs**:
- Date inputs: Full border, rounded-md, focus ring
- Height: h-10
- Icon prefix inside input (pl-10 for input, absolute positioning for icon)

**Table Actions**:
- Row expansion: Entire row clickable
- Detail actions: Icon buttons in actions column
- Hover state: Subtle background on row hover

---

## Icons

**Library**: Heroicons (outline style via CDN)

**Usage**:
- Calendar: date inputs
- ChevronDown/Up: expandable rows
- CheckCircle: complete status
- ExclamationTriangle: missing/alert status
- ClockIcon: hours/time references
- UserGroup: PM-related elements

---

## Responsive Behavior

**Desktop (lg)**: Full table layout, 3-column metric cards
**Tablet (md)**: Full table with horizontal scroll if needed, 2-column metrics
**Mobile (base)**: Card-style list view instead of table, stacked metrics, single column

---

## Animations

Minimal and purposeful only:
- Row expansion: Smooth height transition (200ms)
- Loading states: Gentle pulse
- No hover animations, no scroll effects

---

## Accessibility

- Clear focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Table semantic HTML with proper headers
- Status communicated via text + icon (not color alone)
- Keyboard navigation for table rows and expansion