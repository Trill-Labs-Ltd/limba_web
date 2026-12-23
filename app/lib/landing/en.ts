import { betaContent, features, footerContent, heroContent } from '@/app/lib/data'
import type { LandingCopy } from './types'

export const en: LandingCopy = {
  lang: 'en-GB',
  homeHref: '/',
  homeLabel: 'Limba home',
  navLabel: 'Main navigation',
  store: {
    appStoreHref:
      'https://apps.apple.com/us/app/limba-stretch-flexibility/id6756675956',
    playStoreHref:
      'https://play.google.com/store/apps/details?id=com.trillLabs.limba',
    appStoreLabel: 'Download Limba on the App Store',
    playStoreLabel: 'Download Limba on Google Play',
  },
  hero: {
    ...heroContent,
    phones: [
      {
        src: '/images/stretch-player.png',
        alt: "Limba stretch player showing Child's Pose with a countdown timer",
        showLabel: 'Show stretch player',
      },
      {
        src: '/images/ask-limba.png',
        alt: 'Ask Limba conversational screen',
        showLabel: 'Show Ask Limba',
      },
      {
        src: '/images/dashboard.png',
        alt: "Limba home screen with today's routine and the Find your fix Journeys section",
        showLabel: 'Show home screen',
      },
    ],
    phonesLabel: 'Limba app screens',
    pauseLabel: 'Pause rotating screens',
    playLabel: 'Play rotating screens',
  },
  valueProp: {
    title: 'Wellness that fits your life',
    description:
      'For people who need to feel better, not add another thing to their schedule.',
    features,
  },
  howItWorks: {
    eyebrow: 'How It Works',
    title: 'Behind the app: your journey to feeling better',
    description:
      "Limba is designed for real humans with real stiffness and busy schedules. Here's how we help you build a movement habit that actually sticks.",
    features: [
      {
        id: 'profile',
        title: 'Your Wellness Profile',
        paragraphs: [
          'Limba wants to get to know you. Answer a few questions about your lifestyle, where you feel stiff, and how you spend your days. We transform your answers into a personalised Wellness Profile with risk insights, tension hotspots, and a 30-day roadmap tailored to your body.',
          "You'll see how you compare to others similar to you, get a relief forecast, and understand exactly what Limba will focus on.",
        ],
        screen: {
          src: '/images/carousel/wellness-profile.png',
          alt: 'Limba wellness profile with a body map showing the lower back as the top priority',
        },
      },
      {
        id: 'routines',
        title: 'Personalised Daily Routines',
        paragraphs: [
          'No more generic stretching videos. Limba builds routines uniquely tailored to your body, targeting your tight neck, achy lower back, or stiff hips based on your profile and progress.',
          'Each short routine adapts as you do. Limba learns what works for you, refining your plan over time. Short, beginner-friendly, and designed to be done anywhere.',
        ],
        screen: {
          src: '/images/carousel/todays-routine.png',
          alt: 'Limba personalised daily routine screen',
        },
      },
      {
        id: 'journeys',
        title: 'Journeys',
        paragraphs: [
          'When something has been bothering you for a while, pick a Journey: Bulletproof Knees, Brand New Back, Buttery Hips, or create your own. Tell Limba what you want to work on and get a short daily path built just for you.',
          'Do one short routine a day, watch your progress fill in along a winding path, and earn a milestone badge when you finish. Journeys run alongside your daily routine, and both keep your streak alive.',
        ],
        screen: {
          src: '/images/carousel/journey.png',
          alt: 'Map of the Brand New Back Journey in Limba, 47% complete',
        },
      },
      {
        id: 'ask-limba',
        title: 'Ask Limba',
        paragraphs: [
          'Have a specific ache or discomfort? Just ask Limba. Describe how you feel and Limba is ready to help you fix stiffness, suggest immediate relief stretches, or answer questions about your wellness journey.',
          "It's like having a personal mobility coach in your pocket, available 24/7 to guide you through your aches and pains.",
        ],
        screen: {
          src: '/images/carousel/ask-limba.png',
          alt: 'Ask Limba chat about a stiff lower back',
        },
      },
      {
        id: 'library',
        title: 'The Wellness Library',
        paragraphs: [
          'Some days, you want to choose your own adventure. Browse stretches by body area, including neck and shoulders, lower back, hips, and more.',
          'Every movement comes with smooth animations so you can see exactly how to move. Perfect for those "my shoulder is killing me right now" moments.',
        ],
        screen: {
          src: '/images/library-stretch.png',
          alt: 'Limba library stretch screen showing Cat-Cow with its muscle map and instructions',
        },
      },
      {
        id: 'health-apps',
        title: 'Connects with the health apps you already use',
        paragraphs: [
          'Limba can read your steps, sleep, and recent activity from Apple Health on iOS or Google Health Connect on Android, so each routine is calibrated to how your body actually moved today.',
          'Every completed session is logged back as a stretching workout, helping your mobility work count toward your daily activity totals.',
        ],
      },
      {
        id: 'progress',
        title: 'Progress that is clear, achievable and fun',
        paragraphs: [
          'Limba helps you build consistency with streaks, milestones, achievements, and celebrations so progress feels clear, achievable, and rewarding, not like a chore.',
        ],
      },
    ],
  },
  preview: {
    title: 'What does Limba include?',
    previousLabel: 'Show previous Limba preview',
    nextLabel: 'Show next Limba preview',
    positionLabel: 'App preview carousel position',
    showLabel: (feature) => `Show ${feature} preview`,
  },
  appleHealthAlt: 'Works with Apple Health',
  footer: {
    ...betaContent,
    ...footerContent,
    legalNavLabel: 'Legal navigation',
    otherLanguage: { label: 'Português (Brasil)', to: 'pt-BR' },
  },
}
