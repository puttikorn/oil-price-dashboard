md_content = """# Implementation Plan: AEVO OIL Dashboard Redesign

## 1. Objective
To redesign the current "AEVO OIL" real-time price overview (currently a dark-themed, vertical list layout) into a modern, light-themed analytical dashboard, utilizing the structural and visual design language of the "AEVO Commerce" dashboard.

## 2. Global Theme & Styling (Based on AEVO Commerce)
- **Overall Theme:** Light mode.
- **Background Color:** Light grayish-white (e.g., `#F4F7FE` or `#F8F9FA`) for the main content area to create contrast with the white cards.
- **Sidebar:** Dark navy/slate (e.g., `#1E293B` or `#1C2536`) with white text and a bright blue active state background (e.g., `#2563EB`).
- **Cards/Containers:** Solid white (`#FFFFFF`) with subtle, soft drop shadows (e.g., `box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05)`) and rounded corners (`border-radius: 12px`).
- **Typography:** Sans-serif (e.g., Inter, Roboto, or system-ui). Dark slate (`#0F172A`) for primary text, cool gray (`#64748B`) for secondary text/labels.
- **Accent Colors:** 
  - Positive trend: Emerald Green (`#10B981`)
  - Negative trend: Rose Red (`#F43F5E`)
  - Primary Brand/Chart lines: Royal Blue (`#2563EB`)

## 3. Layout Architecture
The application will transition from a single-column mobile-first view to a **CSS Grid / Flexbox 2-column layout**:
1.  **Left Column (Sidebar):** Fixed width (approx. 250px), full height.
2.  **Right Column (Main Content):** Fluid width, scrollable vertically.

---

## 4. Component Mapping & Data Placement

### A. Sidebar Navigation (Left)
*Replace the current lack of navigation with a structured menu.*
- **Header:** AEVO OIL logo (White text, blue icon).
- **Menu Items:** 
  - Overview (Active - highlighted in blue)
  - Global Markets (WTI/Brent)
  - Thai Retail Prices
  - Historical Trends
  - Alert Settings (Moved from the top buttons in the old UI)

### B. Header Section (Top Right)
- **Title:** "Welcome back, Aevo Oil!"
- **Subtitle:** "Real-time Price Overview (ภาพรวมราคาเรียลไทม์) - Data as of 28/7/2569"
- **Action:** A date/time filter dropdown on the far right (replacing the "Today" dropdown in the Commerce UI).

### C. Top KPI Cards (The "At a Glance" Metrics)
*Map the top four most critical data points from the old UI into the four horizontal summary cards.*
- **Card 1: WTI-PERP (Global Index)**
  - Label: WTI-PERP INDEX
  - Value: `$83.78`
  - Subtext/Trend: `<span style="color: red;">+6.18 (7.96%)</span>` (Use red as it's an increase in cost, or green depending on the user's trading perspective).
  - Icon: Globe/Market icon.
- **Card 2: Gasohol 95 (Top Local)**
  - Label: GASOHOL 95
  - Value: `฿36.69` / LITER
  - Subtext/Trend: `+0.50` (Prev: ฿36.19)
  - Icon: Gas pump icon.
- **Card 3: Gasohol E20**
  - Label: GASOHOL E20
  - Value: `฿31.69` / LITER
  - Subtext/Trend: `+0.50` (Prev: ฿31.19)
  - Icon: Gas pump icon.
- **Card 4: Diesel B7**
  - Label: DIESEL B7
  - Value: `฿36.69` / LITER
  - Subtext/Trend: `0.00` (Prev: ฿36.69)
  - Icon: Truck/Diesel icon.

### D. Main Chart Area: Price Trends
*Replace the "Sales Analytics" chart with the oil trend data.*
- **Card Title:** 7-Day Trading Trend (แนวโน้มราคา 7 วันย้อนหลัง)
- **Subtitle:** Comparison of WTI vs Thai Retail fuel types over time.
- **Visualization:** Multi-line chart (using a library like Chart.js, Recharts, or ApexCharts).
  - Line 1 (Blue): WTI Price
  - Line 2 (Red): Gasohol 95
  - Line 3 (Green): Diesel B7

### E. Detailed Data Table (Bottom Section)
*Replace the "Recent Orders" section with a comprehensive pricing table, consolidating the "All Thai Retail Fuel Types" list.*
- **Card Title:** All Thai Retail Fuel Types (ราคาน้ำมันขายปลีกทุกประเภท)
- **Table Columns:**
  1. Fuel Type (e.g., Gasohol 91, E85, Diesel B10, Premium Diesel)
  2. Current Price (THB/Liter)
  3. Change (บาท)
  4. Status (Up/Down/Stable indicators)
- **Design:** Clean rows with light gray bottom borders, hover effects on rows for better readability.

---

## 5. Implementation Steps

1.  **Project Setup:** Scaffold a new React/Vue project or update the existing HTML/CSS. Import a modern icon library (Lucide, Heroicons).
2.  **CSS Grid Setup:** Create the `.app-container` with a sidebar and main content area. Apply global background colors.
3.  **Sidebar Construction:** Build the dark sidebar, ensuring the layout matches the Commerce UI exactly (user profile at bottom, core management groups).
4.  **Header & KPI Cards:** Build reusable Card components. Extract the WTI and top 3 Thai fuel prices from the current feed and populate these cards.
5.  **Chart Integration:** Implement the line chart for the 7-day trend using mock or historical data.
6.  **Table Construction:** Map the remaining fuel types (Gasohol 91, E85, Diesel B10, B20, Premium) into the standard table layout at the bottom of the page.
7.  **Responsive Polish:** Ensure the grid collapses elegantly on smaller screens (e.g., KPI cards switch from 4 columns to 2 columns to 1 column).
"""

with open("aevo_oil_dashboard_redesign_plan.md", "w", encoding="utf-8") as f:
    f.write(md_content)
    
print("[file-tag: aevo_oil_dashboard_redesign_plan.md]")