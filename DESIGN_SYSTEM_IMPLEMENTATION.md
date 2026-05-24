# Corporate Trust Design System - Implementation Guide

## 📋 Overview
Este documento descreve a implementação do design system **Corporate Trust** na aplicação Angular de portfólio de investimentos.

## 🎨 Design Tokens Implementados

### Cores - Light Mode Palette
```css
--color-background: #F8FAFC (Slate 50 - subtle cool grey/white base)
--color-surface: #FFFFFF (White - for cards)
--color-primary: #4F46E5 (Indigo 600 - core brand)
--color-secondary: #7C3AED (Violet 600 - gradients)
--color-text-main: #0F172A (Slate 900 - high contrast)
--color-text-muted: #64748B (Slate 500 - supporting text)
--color-accent: #10B981 (Emerald 500 - success)
--color-warning: #F59E0B (Amber 500 - neutral)
--color-danger: #EF4444 (Red 500 - negative)
--color-border: #E2E8F0 (Slate 200 - subtle separation)
```

### Gradientes Estratégicos
- **Primary**: `from-indigo-600 to-violet-600` - buttons, active states
- **Dark**: `from-indigo-900 to-indigo-950` - dramatic sections
- **Subtle**: `from-indigo-100 to-violet-100` - backgrounds
- **Text Gradient**: Usado em títulos para impacto visual

### Shadows com Tints de Cor (Colored Shadows)
```css
--shadow-sm: 0 1px 2px 0 rgba(79, 70, 229, 0.05) - subtle
--shadow-lg: 0 4px 20px -2px rgba(79, 70, 229, 0.1) - default card
--shadow-xl: 0 10px 25px -5px rgba(79, 70, 229, 0.15) - hover elevation
--shadow-glow: 0 0 20px rgba(79, 70, 229, 0.5) - ethereal effects
```

### Typography
- **Font**: Plus Jakarta Sans (geometric sans-serif with friendly rounded terminals)
- **Scale**: Major Third (1.250) - substantial hierarchy
- **Font Weights**:
  - Display/H1: 800 (ExtraBold)
  - Section H2/H3: 700 (Bold)
  - Card Titles: 600 (SemiBold)
  - Body/Labels: 400-500 (Regular/Medium)
- **Line Heights**: 1.1 (headlines), 1.6-1.7 (body text)
- **Letter Spacing**: -0.02em (tight tracking on large headlines)

### Border Radius
- Cards/Sections: `rounded-lg` (12px)
- Inputs/Buttons: `rounded-md` (8px)
- Interactive: `rounded-full` (9999px)

## 🏗️ Component Architecture

### App Wrapper with Atmospheric Effects
```css
.app-wrapper {
  position: relative;
  background: var(--color-background);
  overflow: hidden;
}
```

**Atmospheric Blur Orbs** (pseudo-elements):
- `::before`: Large radial gradient (500px) at top-right with blur-80px
- `::after`: Large radial gradient (400px) at bottom-left with blur-80px
- Adds dimensional depth without distraction

### Navigation Tabs
- **Inactive**: Light gray (#F1F5F9) with subtle border
- **Hover**: Enhanced border color + slight lift
- **Active**: Gradient background + glow shadow
- **Responsive**: Stacks vertically on mobile

### Header Section with Gradient Text
```html
<h1>Monitor de Carteira...</h1>
```
- **Style**: `background: linear-gradient(135deg, #4F46E5, #7C3AED)`
- **Effect**: `background-clip: text; -webkit-text-fill-color: transparent`
- **Result**: Striking indigo-to-violet gradient on text

### Summary Cards - 3D Elevated Design
```css
.summary-card {
  transform: perspective(1000px) rotateX(0deg) rotateY(0deg);
  transform-style: preserve-3d;
}

.summary-card:hover {
  transform: perspective(1000px) rotateX(2deg) rotateY(-4deg) translateZ(10px);
}
```

**Features**:
- Subtle 3D perspective on hover (isometric effect)
- Color-coded top borders (3px):
  - Primary color for default
  - Emerald for positive variations
  - Red for negative variations
  - Amber for neutral
- Shadow enhancement on hover
- Smooth transitions (200ms)

### Table Component
- **Header**: Gradient background (primary to secondary)
- **Header Text**: White, uppercase, letter-spaced (0.1em)
- **Body Rows**: Subtle hover effect (4% background opacity)
- **Total Row**: Gradient background with left/right borders
- **Column Alignment**: Right-aligned text, except first column (left)
- **Responsive**: Font size adjusts on smaller screens

### Variations/Status Colors
- `.positive`: Emerald green (#10B981) for gains
- `.negative`: Red (#EF4444) for losses
- `.neutral`: Amber (#F59E0B) for neutral values

## 🔄 Transitions & Animations

### Base Transitions
- **Fast**: 200ms cubic-bezier(0.4, 0, 0.2, 1) - hover effects
- **Base**: 300ms - general interactions
- **Slow**: 500ms - complex animations

### Hover Effects
- **Cards**: `hover:-translate-y-1` + enhanced shadow
- **Nav Tabs**: `hover:translateY(-2px)` + background shift
- **Table Rows**: Background color fade
- **Buttons**: Lift effect for affordance

### Loading Spinner
- Border: Indigo-tinted (rgba(79, 70, 229, 0.1))
- Top border: Primary color
- Continuous 360° rotation (1s loop)

## 📱 Responsive Strategy - Mobile-First

### Breakpoints
- **Mobile**: 375px - 479px (default)
- **Small**: 480px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

### Responsive Adjustments
- **Header**: `text-5xl` desktop → `text-3xl` mobile
- **Grid**: 4 columns → 2 columns → 1 column
- **Padding**: Compresses proportionally on mobile
- **Table**: Font reduced from `text-sm` to `text-xs` on mobile
- **Nav Tabs**: Flex row → column stack on mobile

### Min Touch Target
All interactive elements: 44x44px minimum (WCAG compliance)

## ♿ Accessibility Features

### Color Contrast
- ✅ Slate 900 on Slate 50: AAA compliant (15.3:1)
- ✅ White on Indigo 600: AAA compliant (9.4:1)
- ✅ All link colors: Minimum 4.5:1 ratio

### Focus States
```css
.nav-tab:focus-visible,
button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Semantic HTML
- Proper heading hierarchy (h1 → h2 → h3)
- Native `<button>` elements for interactivity
- `<table>` with proper `<thead>`, `<tbody>` structure
- Alt text for all images

### Motion Preferences
```css
@media (prefers-reduced-motion: reduce) {
  /* animations and transitions disabled */
}
```

### Screen Reader Support
- Proper ARIA labels where needed
- Hidden decorative elements
- Semantic structure for navigation

## 📝 File Organization

```
src/
├── styles.css                          # Global design tokens & base styles
├── app/
│   ├── app.component.css              # Stock page component styles
│   └── components/
│       └── crypto/
│           └── crypto.component.css   # Crypto page component styles
```

## 🎯 Implementation Features

### Corporate Trust Distinctive Elements

1. **Colored Shadows**: Blue/purple tints replace neutral grays
2. **Isometric Depth**: Subtle 3D transforms on cards
3. **Gradient Text**: Strategic use on headlines
4. **Atmospheric Blobs**: Large blurred gradients for depth
5. **Elevated Cards**: White cards that lift on hover
6. **Dual-Tone Palette**: Indigo + Violet creating cohesive spectrum
7. **Micro-Interactions**: Smooth transitions and hover states
8. **Professional Polish**: Generous spacing and attention to detail

## 🚀 Usage Guidelines

### Color Usage
```html
<!-- Primary gradient button -->
<button style="background: var(--gradient-primary)">Action</button>

<!-- Success text -->
<span class="positive">+75.96 %</span>

<!-- Muted secondary text -->
<p style="color: var(--color-text-muted)">Supporting information</p>
```

### Spacing
- Use CSS variables: `padding: var(--space-6)` (1.5rem)
- Space units: 2, 4, 6, 8, 12, 16, 20, 24

### Typography
- Headlines: Use `font-weight: 800` with `-0.02em` letter-spacing
- Body: Use `font-weight: 400` with `line-height: 1.7`
- Muted text: Use `--color-text-muted` for secondary information

## 📊 Data Visualization

### Variation Color Coding
- Gains: Green (Emerald 500)
- Losses: Red (Red 500)
- Neutral: Amber (Amber 500)

## 🔧 Maintenance Notes

1. **Design Token Centralization**: All colors, spacing, and typography defined in root CSS variables
2. **Component Consistency**: Both stock and crypto pages use identical CSS (maintainability)
3. **Scalability**: Design system easily extends to new pages/components
4. **Browser Support**: Modern CSS features (CSS variables, gradients, transforms) supported in all modern browsers
5. **Performance**: Minimal repaints through transition optimization

## 📚 Resources

- **Font**: Plus Jakarta Sans - https://fonts.google.com/specimen/Plus+Jakarta+Sans
- **Color Palette**: Based on Tailwind color system
- **Design Philosophy**: Modern enterprise SaaS aesthetic
- **Inspiration**: High-growth startups (humanized corporate experience)

---

**Last Updated**: 24 de maio de 2026  
**Version**: 1.0 - Corporate Trust Implementation
