---
name: "Mpy Nangkere Bertrand — Executive Architectural Portfolio"
description: "An authoritative, editorial design system inspired by architecture studios and engineering consultancies for Mpy Nangkere Bertrand."
---

## Overview

This design system establishes an executive, intellectual, and timeless digital presence for **Mpy Nangkere Bertrand** — Chadian civil engineer, entrepreneur, and education-sector leader. Drawing inspiration from European and African architectural monographs, engineering consultancies, and international executive portfolios, the aesthetic prioritizes structural clarity, generous whitespace, editorial typography, and restrained material contrast.

The interface is predominantly light (**Warm Ivory** `#F7F5F0` ground with **Pure White** `#FFFFFF` content surfaces), punctuated by authoritative **Deep Midnight Navy** (`#14283D`) sections for visual rhythm. **Architectural Blue** (`#315B79`) anchors interactive actions, while **Muted Bronze** (`#A88961`) is used sparingly for fine architectural rules, section indices, and subtle separators.

Avoid generic startup aesthetics: no glassmorphism, no neon accents, no heavy drop shadows, no decorative gradients, and no overly rounded cards.

## Colors

The palette pairs architectural neutrals with deep maritime navy and muted bronze.

- **Deep Midnight Navy (`#14283D`)**: Primary brand anchor for navigation, editorial headlines, and high-contrast dark sections.
- **Architectural Blue (`#315B79`)**: Secondary interactive color for primary buttons, links, and active states.
- **Warm Ivory (`#F7F5F0`)**: Main page canvas background, providing warmth and editorial restraint.
- **Pure White (`#FFFFFF`)**: Elevated content surfaces, cards, and form fields.
- **Charcoal (`#252B32`)**: Primary body and heading text on light surfaces.
- **Muted Bronze (`#A88961`)**: Sparingly applied to structural hairlines, architectural rules, and section markers.
- **Light Grey (`#E8E7E2`)**: Structural borders, dividers, and subtle grid lines.

```yaml
colors:
  deep-midnight-navy: "#14283D"
  architectural-blue: "#315B79"
  warm-ivory: "#F7F5F0"
  pure-white: "#FFFFFF"
  charcoal: "#252B32"
  muted-bronze: "#A88961"
  light-grey: "#E8E7E2"
  bronze-text: "#745A36"
  bronze-light: "#C7A67C"
  primary: "#14283D"
  on-primary: "#FFFFFF"
  secondary: "#315B79"
  on-secondary: "#FFFFFF"
  surface: "#F7F5F0"
  on-surface: "#252B32"
  surface-container: "#FFFFFF"
  on-surface-container: "#252B32"
  surface-container-low: "#F2F1EC"
  surface-dark: "#14283D"
  on-surface-dark: "#F7F5F0"
  on-surface-variant: "#474744"
  outline: "#C8C6C2"
  outline-variant: "#E8E7E2"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

An editorial dual-font pairing: **Playfair Display** brings classical authority and intellectual gravity to display headlines and section titles, while **Inter** delivers crisp technical precision for body copy, navigation, and metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 64px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.4px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 36px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 1.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
```

## Layout & Spacing

The layout uses a **12-column architectural grid** on desktop (`max-w-7xl`, 1280px container) with generous outer margins and asymmetric editorial splits (e.g., 7-column editorial introduction paired with 5-column portrait framing). Tablet collapses to 8 columns, and mobile stacks cleanly into a single column with `20px`–`24px` horizontal padding.

All spacing derives from an `8px` base unit (`4px` micro-step).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-md: 64px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is expressed through **tonal surface contrast** and **crisp 1px architectural hairlines** (`#E8E7E2`) rather than drop shadows. Content cards sit cleanly on `#FFFFFF` against the `#F7F5F0` ivory canvas, or use subtle border framing. Shadows are omitted entirely to preserve a flat, print-inspired editorial feel.

## Shapes

Corners are sharp and architectural. Buttons, inputs, and cards use minimal radii (`2px`–`4px`) or sharp `0px` edges for editorial image frames and dividers. Avoid pill-shaped cards or large rounded corners.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 4px
  md: 6px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, deliberate, and architectural. Hover states on links, buttons, and portfolio cards transition color or border opacity cleanly without bouncy springs or excessive translation. All animations respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Measured, authoritative, factual, and internationally minded. Never promotional, sensational, or inflated.
- **Factuality:** Represent verified credentials (ONIC-T registration `0028 IC-ONIC-T/2022`, M2E École Polytechnique, ENSTP Chad, Hope Givers Conference Center in Koubri, Burkina Faso) accurately without inventing awards, metrics, or unverified claims.
- **Capitalisation:** Sentence case for body copy and descriptions; Title Case for navigation items, page titles, and primary CTAs; uppercase tracked metadata (`label-md`) for eyebrows and section indices.
- **CMS Readiness:** All content blocks (hero, biography, timeline, experience entries, projects, insights, contact details) are structured as modular, repeatable data-driven components compatible with a React + TypeScript CMS.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
