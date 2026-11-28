---
name: Obsidian Kinetic
colors:
  surface: '#131315'
  surface-dim: '#131315'
  surface-bright: '#39393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1b1b1d'
  surface-container: '#201f21'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353437'
  on-surface: '#e5e1e4'
  on-surface-variant: '#d4c5ac'
  inverse-surface: '#e5e1e4'
  inverse-on-surface: '#303032'
  outline: '#9c8f78'
  outline-variant: '#504532'
  surface-tint: '#fbbc0e'
  primary: '#ffd88a'
  on-primary: '#402d00'
  primary-container: '#f5b700'
  on-primary-container: '#664a00'
  inverse-primary: '#795900'
  secondary: '#c8c5cc'
  on-secondary: '#303035'
  secondary-container: '#47464c'
  on-secondary-container: '#b6b4bb'
  tertiary: '#80ecff'
  on-tertiary: '#00363d'
  tertiary-container: '#00d4ec'
  on-tertiary-container: '#005762'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdea0'
  primary-fixed-dim: '#fbbc0e'
  on-primary-fixed: '#261a00'
  on-primary-fixed-variant: '#5c4300'
  secondary-fixed: '#e4e1e8'
  secondary-fixed-dim: '#c8c5cc'
  on-secondary-fixed: '#1b1b20'
  on-secondary-fixed-variant: '#47464c'
  tertiary-fixed: '#9cf0ff'
  tertiary-fixed-dim: '#00daf3'
  on-tertiary-fixed: '#001f24'
  on-tertiary-fixed-variant: '#004f58'
  background: '#131315'
  on-background: '#e5e1e4'
  surface-variant: '#353437'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Space Grotesk
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.06em
  label-md:
    fontFamily: Space Grotesk
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Space Grotesk
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  gutter-lg: 1.5rem
  margin: 2rem
  margin-compact: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.25rem
---

## Brand & Style

This design system embodies an executive, ultra-modern dark mobility ecosystem. Tailored specifically for desktop-scale operational command and exclusive tenant booking journeys, it balances high-density industrial telemetry with the refined polish of luxury automotive concierge services.

### Personality & Emotional Response
- **Sovereign & Precise:** Evoking complete mastery over micro-mobility fleets, high-value vehicle assets, and scheduling telemetry without cognitive clutter.
- **Electric Prestige:** Merging deep obsidian and charcoal layers with luminous electric gold accents to communicate exclusivity, speed, and responsiveness.
- **Focused Authority:** Dense data points, live spatial states, and operational matrices presented with surgical clarity and high visual contrast.

### Visual Style
The system combines **Dark Luxury Minimalism** with **Tactile Telemetry**:
- Pitch-black and layered charcoal containers prevent eye fatigue during intensive desktop operations.
- Ultra-subtle inner borders and glass-edge rims delimit cards without adding visual weight.
- Kinetic electric gold highlights act as single-focus interaction beacons for key conversion, deployment, and live-status triggers.

## Colors

The palette leverages a dark-first foundation structured in progressive depth tiers, accented by radiant functional beacons.

### Base Surfaces & Containers
- **Base Canvas (`#0F0F11`):** Primary desktop app background for outer frames and deep recesses.
- **Surface Elevation 1 (`#17171A`):** Core card bodies, secondary navigation rails, and utility panels.
- **Surface Elevation 2 (`#1F1F24`):** Elevated widgets, hovering elements, table headers, and modal overlays.
- **Border Rim (`#2A2A32`):** Structural 1px division lines providing clean separation between dark tiles.

### Brand Accents & Illuminations
- **Primary Electric Gold (`#F5B700`):** Core action driver, active route polyline, and critical state driver.
- **Gold Hover / Bright Glow (`#FFCC00`):** Interactive glow on hover and pressed states.
- **On-Primary Tint (`#0F0F11`):** Deep black text/icons placed over primary gold surfaces for maximal contrast.

### High-Contrast Status Spectrum
- **Available (`#10B981` / Background: `rgba(16, 185, 129, 0.12)`): Fleet asset ready for immediate dispatch or tenant reservation.
- **In Use / Active (`#F5B700` / Background: `rgba(245, 183, 0, 0.12)`): Fleet unit currently dispatched, on route, or in an active rental session.
- **Charging / Telemetry Sync (`#00E5FF` / Background: `rgba(0, 229, 255, 0.12)`): EV battery docking, power draw, or live cloud calibration.
- **Maintenance / Anomaly (`#EF4444` / Background: `rgba(239, 68, 68, 0.12)`): Hardware fault, geofence breach, or service lock.

## Typography

The typographic hierarchy is built on two complementary typefaces:

1. **Plus Jakarta Sans** governs all editorial headlines, subheadings, and dense transactional body text. Its rounded terminal geometry softens modern technical layouts while maintaining exceptional legibility in dark mode interfaces.
2. **Space Grotesk** serves as the technical telemetry and metadata anchor. Used across status badges, asset IDs (e.g., `VIN: #9042-EV`), speed/battery metrics, time stamps, and uppercase card category headers.

### High-Density Calibration
- **Primary Text:** Crisp Pure White (`#FFFFFF`) for headers and active quantitative values.
- **Secondary Text:** Muted Titanium (`#9E9EA8`) for secondary labels, table sub-values, and descriptions.
- **Tertiary Text:** Steel Mute (`#5E5E6B`) for disabled states, structural timestamp dividers, and subtle axis guides.

## Layout & Spacing

The portal is optimized for expansive desktop workstations (1440px to 2560px), utilizing a fluid 12-column responsive layout engine configured for high-density operations.

### Desktop Layout Architecture
- **Dual Partitioning Mode:** 
  - **Operator Fleet Command:** Employs a persistent narrow navigation bar (72px collapsed / 240px expanded), an interactive GIS Map/Telemetry partition (dynamic 7 or 8 columns), and an expandable asset matrix tray (4 or 5 columns).
  - **Tenant Booking/Rental Portal:** Centered 12-column structured view with fixed outer margins (`2rem`), optimized for vehicle catalog comparison, tier selection, and reservation timelines.
- **Desktop Breakpoints:**
  - `Desktop Wide` (≥1680px): 12 columns, 24px (`1.5rem`) gutters, 32px (`2rem`) canvas margins.
  - `Desktop Standard` (1280px - 1679px): 12 columns, 20px (`1.25rem`) gutters, 24px (`1.5rem`) margins.
  - `Desktop Compact` (1024px - 1279px): Collapsible panels convert to off-canvas overlays, maintaining 16px (`1rem`) gutters.

## Elevation & Depth

Visual hierarchy does not rely on heavy drop shadows, which can muddy dark user interfaces. Instead, the design system utilizes **tonal luminance layering**, **subtle perimeter keylines**, and **localized radiance**.

### Elevation Tiers
- **Tier 0 (Base Floor - `#0F0F11`):** Underlying viewport background and map canvases.
- **Tier 1 (Surface Tiles - `#17171A`):** Core fleet tables, summary KPI blocks, and tenant search panes. Defined by a crisp 1px border (`#2A2A32`).
- **Tier 2 (Floating Inspect Panels - `#1F1F24`):** Drawer sheets, flyout vehicle telemetry modals, and hover previews. Elevated with a refined ambient shadow: `0 12px 32px -4px rgba(0, 0, 0, 0.65)`, complemented by a 1px top highlight border of `rgba(255, 255, 255, 0.08)`.
- **Tier 3 (Active Attention / Alerts):** Floating popovers and dropdown triggers featuring an electric ambient glow: `0 0 20px -2px rgba(245, 183, 0, 0.18)`.

## Shapes

The design system adopts a **Controlled Rounded** geometry (`roundedness: 2`), reflecting the sleek, aerodynamic contours of contemporary luxury electric mobility.

- **Base Components (Inputs, Small Badges, Table Rows):** `0.5rem` (8px). Delivers structural, compact utility.
- **Cards & Data Widgets (`rounded-lg`):** `1rem` (16px). Creates distinct, touchpoint-friendly modules.
- **Drawers & Modals (`rounded-xl`):** `1.5rem` (24px). Softens large containment areas.
- **Pills & Status Indicators:** Full-radius circular caps (`9999px`) for telemetry indicators, live counter badges, and category tags.

## Components

### Buttons
- **Primary CTA:** Background `#F5B700`, text `#0F0F11` (Plus Jakarta Sans, 600 weight). On hover: `#FFCC00` with subtle golden glow (`box-shadow: 0 0 16px rgba(245, 183, 0, 0.35)`). Active state applies a scale transform (`scale(0.98)`).
- **Secondary / Action Ghost:** Background `#1F1F24`, border `1px solid #2A2A32`, text `#FFFFFF`. On hover: border color transitions to `#F5B700`, text brightens.
- **Destructive Action:** Background `rgba(239, 68, 68, 0.12)`, border `1px solid rgba(239, 68, 68, 0.3)`, text `#EF4444`.

### Status Pills & Telemetry Chips
- Rendered in uppercase Space Grotesk (`label-sm`).
- Composed of an 8px circular status light next to the label, enclosed within a high-contrast muted background:
  - **Available:** Light `#10B981`, surface `rgba(16, 185, 129, 0.12)`, border `rgba(16, 185, 129, 0.25)`.
  - **In Use:** Light `#F5B700`, surface `rgba(245, 183, 0, 0.12)`, border `rgba(245, 183, 0, 0.25)`.
  - **Maintenance / Fault:** Light `#EF4444`, surface `rgba(239, 68, 68, 0.12)`, border `rgba(239, 68, 68, 0.25)`.
  - **Charging:** Light `#00E5FF`, surface `rgba(0, 229, 255, 0.12)`, border `rgba(0, 229, 255, 0.25)`.

### Input Fields & Search Bars
- Background `#17171A`, 1px border `#2A2A32`, text `#FFFFFF`, placeholder `#5E5E6B`.
- Integrated leading icons (such as geolocation pins or magnifying lenses) rendered in `#9E9EA8`.
- Focus state activates an electric gold keyline: `border-color: #F5B700` with an outer ring of `0 0 0 2px rgba(245, 183, 0, 0.2)`.

### Cards & Fleet Widgets
- Built on `#17171A` with a 16px outer radius and 1px border (`#2A2A32`).
- Feature an inner content pad of `1.25rem` to `1.5rem`.
- Vehicle overview cards include an edge-to-edge dark container showcasing model previews, battery level indicators (color-coded bars), and an integrated bottom action drawer.

### Checkboxes & Toggle Switches
- Checkboxes: `#1F1F24` background with `#2A2A32` border. When checked: background `#F5B700`, check icon `#0F0F11`.
- Toggle Switch: Track `#2A2A32` (active: `#F5B700`), thumb `#FFFFFF` (active thumb: `#0F0F11`).

### Specialized Domain Components
- **Vehicle Telemetry Bar:** Segmented battery/fuel gauge featuring real-time range estimation (`Est. 340 km`) formatted in monospace numeric values.
- **Role Portal Switcher:** Seamless desktop segmented control allowing quick transitions between **Operator Command** and **Tenant Portal**, highlighted by a sliding `#F5B700` indicator pill.