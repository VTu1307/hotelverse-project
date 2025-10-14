# Smart Hotel Management System - Design Guidelines

## Design Approach

**Hybrid Strategy**: Hospitality-inspired customer experience meets utility-focused admin dashboard
- **Customer Interface**: Draw inspiration from Airbnb's welcoming aesthetics and Booking.com's clarity
- **Admin Interface**: Linear's clean dashboard patterns with real-time data visualization
- **Device Controls**: Apple Home-inspired minimalist smart controls

## Core Design Principles

1. **Trust & Hospitality**: Warm, professional aesthetic that inspires confidence
2. **Dual-Experience Clarity**: Distinct visual language for customer vs admin interfaces
3. **Real-time Feedback**: Immediate visual response to device state changes
4. **Efficiency First**: Admin tools prioritize speed and data density

## Color Palette

**Customer Interface (Warm & Welcoming)**
- Primary: 200 45% 45% (Sophisticated teal-blue)
- Accent: 25 85% 60% (Warm coral for CTAs)
- Background Light: 0 0% 98%
- Background Dark: 220 15% 12%

**Admin Interface (Professional & Clean)**
- Primary: 220 70% 50% (Professional blue)
- Success: 142 76% 36% (Status indicators)
- Warning: 38 92% 50% (Alerts)
- Background Dark: 222 47% 11%

**Device Status Colors**
- Active/On: 142 76% 36% (Green)
- Inactive/Off: 215 20% 65% (Neutral gray)
- Transition: 200 98% 39% (Cyan for loading)

## Typography

**Font Stack**
- Primary: 'Inter' (Google Fonts) - All UI elements
- Accent: 'Playfair Display' (Google Fonts) - Customer-facing headings only

**Scale**
- Hero Heading: text-5xl font-bold (Customer)
- Section Heading: text-3xl font-semibold
- Card Title: text-xl font-medium
- Body: text-base
- Caption: text-sm text-muted-foreground

## Layout System

**Spacing Primitives**: Use Tailwind units of 4, 6, 8, 12, 16 for consistency
- Component padding: p-6 or p-8
- Section spacing: py-12 md:py-16 lg:py-24
- Card gaps: gap-6
- Grid spacing: gap-8

**Container Strategy**
- Customer pages: max-w-7xl mx-auto px-4
- Admin dashboard: Full-width with sidebar (aside w-64, main flex-1)
- Content cards: max-w-4xl for optimal readability

## Component Library

### Customer Interface Components

**Hero Section (Landing/Home)**
- Full-width hero with luxury hotel image (80vh)
- Centered heading + subheading overlay
- Integrated date picker search bar (check-in/check-out)
- Blurred backdrop for text overlay (backdrop-blur-md bg-black/40)

**Room Cards**
- Image carousel (aspect-ratio-[4/3])
- Room type badge (top-right overlay)
- Price display (bold, large, per night)
- Quick specs (guests, beds, size) with icons
- Hover: Subtle lift (transform scale-105) + shadow increase

**Booking Flow**
- Step indicator (horizontal progress bar)
- Date selector with calendar dropdown
- Guest count selector (+ / - buttons)
- Summary card (sticky on scroll)
- Prominent CTA button

**My Bookings Dashboard**
- Timeline view of past/upcoming bookings
- Booking cards with status badges
- "Control Room" button (only for checked-in status)
- QR code for mobile access

### Smart Device Controls

**Device Control Panel** (Post Check-in)
- Card-based layout per device type
- Large toggle switches (iOS-style)
- Real-time status indicators (animated pulse for transitions)
- Icon + label + current state
- Temperature slider for AC (range input styled)
- Light intensity slider (if applicable)

**Real-time Visual Feedback**
- Device state changes: 200ms transition
- Loading state: Skeleton pulse animation
- Success: Brief green flash on toggle
- Error: Shake animation + red border

### Admin Dashboard Components

**Statistics Overview**
- 4-column grid on desktop (2 on tablet, 1 on mobile)
- Metric cards: Large number + trend indicator
- Revenue: Currency formatting with chart preview
- Occupancy: Percentage with visual gauge
- Icon + label + value layout

**Room Management Table**
- Sortable columns (room number, type, price, status)
- Quick actions dropdown (Edit, Delete, View Details)
- Inline edit for price updates
- Add New Room: Modal form with image upload

**Booking Management**
- Filterable table (by status, date range)
- Status badges (Pending/Confirmed/Checked-in/Checked-out)
- Quick status update dropdown
- Customer details expandable row

**Central Device Control**
- Room grid view (cards showing all devices per room)
- Multi-select for bulk operations
- Visual device state (on/off) with color coding
- Override controls with confirmation

## Navigation

**Customer Navigation**
- Top nav: Logo, Rooms, My Bookings, Profile
- Sticky header with scroll fade
- Mobile: Hamburger menu (slide-in drawer)

**Admin Navigation**
- Left sidebar: Dashboard, Rooms, Bookings, Devices, Settings
- Active state: Background highlight + left border accent
- Collapsible on mobile (icon menu)

## Forms & Inputs

**Styling**
- Rounded corners: rounded-lg
- Border: border-2 with focus:ring-2
- Dark mode: bg-gray-800 with lighter borders
- Floating labels for better UX
- Error states: Red border + helper text below

**Button Hierarchy**
- Primary CTA: Solid accent color (bg-coral hover:brightness-110)
- Secondary: Outline variant
- Tertiary: Ghost (hover:bg-gray-100)
- Sizes: Default (px-6 py-3), Small (px-4 py-2), Large (px-8 py-4)

## Animations

**Sparingly Used**
- Device toggle: 200ms smooth transition
- Card hover: Transform + shadow (150ms ease)
- Modal entry: Fade + scale (300ms)
- Page transitions: Fade only (200ms)
- Real-time updates: Subtle pulse animation

## Images

**Hero Image**
- Full-width luxury hotel exterior or lobby (professional photography)
- 1920x1080 minimum resolution
- Subtle overlay gradient for text readability

**Room Images**
- High-quality interior photos (1200x800)
- Multiple angles per room (carousel)
- Consistent lighting and composition

**Icon Usage**
- Heroicons CDN for all interface icons
- Device-specific icons (light bulb, AC, temperature)
- Consistent 24px size, outlined style

## Dark Mode Implementation

**Consistency Mandate**
- All forms and inputs: bg-gray-800/900 variants
- Text: text-gray-100 for primary, text-gray-400 for secondary
- Borders: border-gray-700
- Cards: bg-gray-800 with subtle border
- Maintain color contrast ratios (WCAG AA minimum)

## Responsive Breakpoints

- Mobile: base (< 640px) - Stack all layouts
- Tablet: md (768px) - 2-column grids
- Desktop: lg (1024px) - Full multi-column layouts
- Large: xl (1280px) - Enhanced spacing and typography scale

## Key Screens Layout

**Customer Home**: Hero with search → Featured Rooms Grid (3 cols) → Amenities Section → Call-to-Action

**Room Details**: Large image gallery → Room info card → Booking widget (sticky) → Similar rooms

**Admin Dashboard**: Sidebar → Stats grid (top) → Charts row → Recent bookings table → Quick actions

**Device Control**: Room header → Device grid (2-3 cols) → Real-time status footer

This design creates a **premium hospitality experience** for customers while providing **efficient, data-rich tools** for administrators, all unified by consistent spacing, typography, and real-time interaction patterns.