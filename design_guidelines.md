# Logistics Dashboard Design Guidelines

## Design Approach
**System-Based Approach**: Drawing from Material Design and modern dashboard aesthetics (Linear, Vercel dashboards) to create a professional, data-focused interface optimized for information density and analytical workflows.

**Design Principles**:
- Clarity over decoration: Every element serves analytical purpose
- Information hierarchy: Critical metrics immediately visible
- Scannable layouts: Quick pattern recognition for data analysis
- Professional restraint: Clean, focused aesthetic that enhances data comprehension

---

## Typography

**Font Families**: 
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for numbers/data)

**Hierarchy**:
- Dashboard Title: text-2xl, font-semibold
- Section Headers: text-lg, font-semibold
- KPI Labels: text-sm, font-medium, uppercase, tracking-wide
- KPI Values: text-3xl/text-4xl, font-bold, JetBrains Mono
- Table Headers: text-xs, font-semibold, uppercase
- Body Text/Data: text-sm, font-normal
- Metric Changes: text-xs, font-medium

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, mb-8)

**Container Structure**:
- Full viewport dashboard layout
- Sidebar navigation: w-64 (fixed width)
- Main content: flex-1 with max-w-7xl, px-6 py-8
- Section spacing: space-y-8 between major sections
- Card padding: p-6 for standard cards, p-4 for compact

**Grid Systems**:
- KPI Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-4, gap-6
- Charts Section: grid-cols-1 lg:grid-cols-2, gap-6
- Analytics Tables: Full-width single column for readability

---

## Component Library

### Navigation
**Sidebar Navigation** (fixed left):
- Logo/Brand area at top (h-16, px-6)
- Navigation items with icon + label (px-4, py-3, rounded-lg)
- Active state indicator (left border accent or background treatment)
- Sections: Dashboard, Reports, Partners, Settings

**Top Bar** (sticky):
- Partner multi-select dropdown (left)
- Date range picker (center-right)
- Export buttons group (right)
- User profile/notifications (far right)

### Dashboard Cards

**KPI Cards** (4-column grid):
- Card structure: rounded-xl, shadow-sm, p-6
- Icon container: w-12 h-12, rounded-lg (top-left)
- Metric label (below icon)
- Large metric value (JetBrains Mono, text-3xl)
- Trend indicator: Small badge with arrow icon + percentage (text-xs)
- Sparkline mini-chart (optional for advanced cards)

**Chart Cards**:
- Full-width or 2-column grid
- Card header: flex justify-between with title + time filter dropdown
- Chart container: h-80 for line/bar charts, h-64 for smaller charts
- Use Chart.js or Recharts for visualizations
- Include legend and axis labels for clarity

### Data Tables

**Analytics Table**:
- Sticky header row (bg treatment, shadow-sm)
- Row hover states for interactivity
- Column headers: sortable with icon indicators
- Zebra striping for row alternation
- Action column (right-most): View details, Download icons
- Pagination controls (bottom): showing "1-20 of 156 results"

**Column Types**:
- Status badges: rounded-full, px-3, py-1, text-xs (Success/Pending/Failed states)
- Numeric data: right-aligned, JetBrains Mono
- Text data: left-aligned, truncate for long content
- Date/Time: text-sm, medium weight

### Form Controls

**Partner Multi-Select Dropdown**:
- Custom dropdown with checkboxes
- Search/filter input at top
- "Select All" / "Clear All" options
- Selected count badge
- Apply button to confirm selection

**Date Range Picker**:
- Preset options: Today, Last 7 Days, Last 30 Days, Custom
- Calendar popover for custom range
- Display selected range in button label

**Export Buttons**:
- Button group: CSV and PDF options
- Icon + label format
- Disabled state when no data selected

### Filters & Controls Bar
- Horizontal layout above main content (mb-6)
- Flex justify-between alignment
- Left: Partner selector + Date range
- Right: Export controls + View options toggle (table/chart)

---

## Data Visualization Principles

**Chart Color Coding**:
- Use consistent partner color mapping across all visualizations
- Limit to 5-7 distinct partner colors for clarity
- Use neutral tones for aggregated/total data

**Chart Types**:
- Line charts: Delivery trends over time
- Bar charts: Partner performance comparisons
- Pie/Donut charts: Delivery status distribution
- Stacked bars: Multi-metric comparisons

**Chart Anatomy**:
- Clear axis labels and units
- Grid lines for reference (subtle treatment)
- Tooltips on hover with detailed breakdown
- Legend positioned consistently (bottom or right)

---

## Responsive Behavior

**Desktop-First Approach** (primary use case):
- Optimized for 1440px+ screens
- Sidebar always visible
- 4-column KPI grid
- 2-column chart layouts

**Tablet Adaptation** (1024px-1439px):
- Collapsible sidebar (hamburger menu)
- 3-column KPI grid
- Single-column charts

**Mobile** (< 1024px):
- Hidden sidebar (drawer menu)
- Single-column KPI cards
- Horizontal scroll tables with sticky columns
- Stacked filter controls

---

## Icons
**Library**: Heroicons (via CDN)
- Dashboard metrics: chart-bar, truck, clock, currency-dollar
- Navigation: home, document-text, user-group, cog
- Actions: download, filter, calendar, search
- Status: check-circle, clock, x-circle, exclamation

---

## Accessibility
- Keyboard navigation for all interactive elements
- ARIA labels for icon-only buttons
- Focus indicators (ring-2, ring-offset-2)
- Sufficient contrast ratios for all text
- Table headers properly marked with scope attributes

---

## Performance Considerations
- Virtualized tables for large datasets (100+ rows)
- Lazy load chart libraries
- Debounced search/filter inputs
- Loading skeletons for async data fetches