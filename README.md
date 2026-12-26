# Limba Web - Marketing Landing Page

A responsive marketing landing page for Limba, an AI-powered wellness app that delivers personalised micro-routines in under 5 minutes a day. Built with Next.js 14, React, TypeScript, and TailwindCSS.

## Features

- 🎨 Clean, modern wellness aesthetic with soft teal/mint greens
- 📱 Fully responsive design (mobile-first)
- ⚡ Optimised with Next.js 14 App Router & Image component
- 🎯 Semantic HTML with full accessibility support
- ✨ Smooth hover interactions and animations
- 🧩 Modular component architecture
- 📦 Type-safe with TypeScript strict mode
- 🎮 Interactive milestone gallery with hover/tap states
- 📧 Waitlist signup with Supabase backend
- 🔍 SEO optimised with comprehensive metadata

## Tech Stack

- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript 5** - Type safety
- **TailwindCSS 3** - Utility-first CSS
- **Supabase** - Database for waitlist signups
- **Vercel** - Deployment platform

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for waitlist functionality)

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
# Production only: public replies under keyword comments (/api/keyword-reply)
UPLOAD_POST_API_KEY=
UPLOAD_POST_WEBHOOK_SECRET=
```

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page.

### Build for Production

```bash
npm run build
npm start
```

## Keyword comment replies (`/api/keyword-reply`)

Upload-Post calls this when someone comments on a character's Instagram post.
If the post has a live keyword message and the comment is the keyword, it posts
a short public reply ("Just sent it to your messages"). Upload-Post sends the
private message itself. The keyword comes from the caption, so new posts need no
setup. To turn it off, remove the webhook in Upload-Post.

## Tracked store links (`/go/<slug>`)

One link per bio. It sends iPhone to the App Store, Android to Google Play and
everything else to the homepage, with the campaign attached. Use these in bios,
never raw store links. Defined in `app/lib/storeLinks.ts`.

| Where | Link | Source | Campaign |
| --- | --- | --- | --- |
| Tracy, Facebook | `getlimba.com/go/tracy` | `tracy_facebook` | `tracy_facebook_bio_link` |
| Tracy, Instagram | `getlimba.com/go/tracy-ig` | `tracy_instagram` | `tracy_instagram_bio_link` |
| Amanda, Facebook | `getlimba.com/go/amanda` | `amanda_facebook` | `amanda_facebook_bio_link` |
| Amanda, Instagram | `getlimba.com/go/amanda-ig` | `amanda_instagram` | `amanda_instagram_bio_link` |
| Denise, Facebook | `getlimba.com/go/denise` | `denise_facebook` | `denise_facebook_bio_link` |
| Denise, Instagram | `getlimba.com/go/denise-ig` | `denise_instagram` | `denise_instagram_bio_link` |

On iPhone, every character link opens the App Store custom product page
"Mobility after 60" (`MOBILITY_PRODUCT_PAGE_ID`).

`tracy-tiktok` and `amanda-tiktok` follow the same pattern. Any other slug works
too: its source is `getlimba_go` and its campaign is the slug.

Where the results show up:

- **Android:** on the user in Mixpanel, as `acquisition_source` (source) and
  `acquisition_campaign` (campaign), through AppsFlyer.
- **iPhone:** totals only, in App Store Connect → Analytics → Campaigns. Apple
  does not tell the app which link a user came from, so these users are
  `organic` in Mixpanel.

Before 13 Dec 2026 the campaigns were `tracy_bio` and `amanda_bio`, shared by
Facebook and Instagram. Older App Store Connect data still uses those names.

## Project Structure

```
Limba-web/
├── app/
│   ├── api/
│   │   └── waitlist/
│   │       └── route.ts        # Waitlist API endpoint
│   ├── components/
│   │   ├── icons/              # SVG icon components
│   │   │   ├── SparkleIcon.tsx
│   │   │   ├── ClockIcon.tsx
│   │   │   ├── TrophyIcon.tsx
│   │   │   └── MilestoneIcons.tsx  # Spark, Seed, Compass, Flame, etc.
│   │   ├── layout/             # Header, Footer, Logo
│   │   ├── sections/           # Page sections
│   │   │   ├── HeroSection.tsx
│   │   │   ├── ValuePropSection.tsx
│   │   │   ├── LearnMoreSection.tsx
│   │   │   └── BetaLaunchSection.tsx
│   │   └── ui/                 # Reusable UI components
│   │       ├── Button.tsx
│   │       ├── Badge.tsx
│   │       ├── FeatureCard.tsx
│   │       ├── PhoneMockup.tsx
│   │       └── WaitlistModal.tsx
│   ├── lib/
│   │   ├── constants.ts
│   │   ├── data.ts
│   │   ├── supabase.ts         # Supabase client
│   │   └── supabase-admin.ts   # Supabase admin client (bypasses RLS)
│   ├── types/
│   │   └── index.ts
│   ├── globals.css
│   ├── layout.tsx              # Root layout with SEO metadata
│   └── page.tsx
├── public/
│   ├── images/                 # App screenshots, assets & branding
│   │   ├── dashboard.png
│   │   ├── login.png
│   │   ├── wellness-analysis-screen.png
│   │   ├── milestone.png       # Seed Planted milestone artwork
│   │   ├── limba-mascot-asset.png
│   │   ├── LIMBA@2x.png        # High-res logo for retina
│   │   └── Logo.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── favicon-96x96.png
│   ├── apple-touch-icon.png
│   ├── web-app-manifest-192x192.png
│   ├── web-app-manifest-512x512.png
│   └── site.webmanifest
├── next.config.js
├── tailwind.config.ts
└── package.json
```

## Page Sections

### Hero Section
- Main headline with animated phone mockups
- Primary and secondary CTAs
- Badge highlighting Stanford & Imperial College expertise

### Value Proposition Section
- Three feature cards: Personalised, Under 5 Minutes, Progress That Sticks
- Clean grid layout with icons

### Learn More Section
- In-depth feature explanations with SVG icons:
  - **AI Wellness Profile** - Pre-paywall personalised analysis
  - **AI-Crafted Daily Routines** - Generated by latest AI models, adapts over time
  - **Wellness Library** - Self-serve stretches by body area with animations
  - **Streaks That Support** - Gentle flame counter with warm nudges
  - **Milestones & Achievements** - Unlock badges from first session to 90 days
  - **Celebrations** - Confetti and animations for every milestone
  - **Meet Limba the Cat** - Your wellness companion that reflects your progress
- Beautiful milestone preview image showing the "Seed Planted" achievement
- Interactive Limba mascot card with hover effects (scale + lift animation)
- Responsive grid layout

### Beta Launch Section
- Waitlist signup CTA
- Benefits list for early adopters

## Waitlist API

The `/api/waitlist` endpoint handles email signups:

- **POST** - Add email to waitlist
- Validates email format
- Handles duplicate detection
- Uses Supabase service role key to bypass RLS

### Supabase Table Schema

```sql
CREATE TABLE waitlist_signups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  source TEXT DEFAULT 'landing_page',
  referred_by_code TEXT,
  status TEXT DEFAULT 'waiting',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE waitlist_signups ENABLE ROW LEVEL SECURITY;
```

## Deployment (Vercel)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Deploy

## SEO

Comprehensive metadata including:
- Title and description optimised for AI wellness keywords
- Open Graph tags for social sharing
- Twitter card support
- Favicons for all platforms
- Web app manifest

## Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Proper heading hierarchy
- Focus-visible states
- Keyboard navigation support
- Emoji with proper accessibility attributes

## Licence

Private - © 2025 Limba. All rights reserved.
