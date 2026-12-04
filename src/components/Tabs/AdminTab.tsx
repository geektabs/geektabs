import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cloud,
  Compass,
  Cpu,
  Database,
  Layers,
  Lock,
  LogOut,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ADMIN_APP_NAME,
  adminAuth,
  isAuthorizedAdminUser,
  signInAdminWithGoogle,
  signOutAdmin,
  warmAdminPopupResolver,
} from '../../services/adminAuth';

interface AdminTabProps {
  onNavigate: (tab: string) => void;
}

interface TechSourceItem {
  category: string;
  name: string;
  purpose: string;
}

interface PageSummaryItem {
  order: string;
  name: string;
  route: string;
  summary: string;
  highlights: string[];
}

interface WhyUseItem {
  title: string;
  badge: string;
  description: string;
}

const TECH_SOURCES: TechSourceItem[] = [
  {
    category: 'Frontend UI & Styling',
    name: 'React 19, TypeScript, Vite 6 & Tailwind CSS v4',
    purpose: 'Component architecture, strict static typing, fast bundling, and responsive Light / Dark / Frosted Glass theming.',
  },
  {
    category: 'Motion & Interaction',
    name: 'Motion v12 (motion/react) & Lucide React',
    purpose: 'Smooth tab transitions, interactive Reorder drag-and-drop for To-Do and Note webcards, and crisp vector iconography.',
  },
  {
    category: 'Rich Text & Documents',
    name: 'TipTap v3 & date-fns v4',
    purpose: 'Full WYSIWYG formatting (headings, lists, checklists, underline) inside Notes plus accurate calendar & holiday math.',
  },
  {
    category: 'Offline PWA & Visual Export',
    name: 'vite-plugin-pwa & html-to-image',
    purpose: 'Installable Progressive Web App manifest/service worker for offline reliability and high-res snapshot utilities.',
  },
  {
    category: 'Backend & Server Proxy',
    name: 'Node.js + Express v4 (server.ts, Port 3000)',
    purpose: 'Serves SPA routes with dynamic per-route SEO meta tags, /robots.txt, /sitemap.xml, and secure server-side API proxies.',
  },
  {
    category: 'Local-First Storage',
    name: 'localStorage, IndexedDB, OPFS & CacheStorage',
    purpose: 'Multi-layer durable client persistence for tasks, notes, bookmarks, calendar reminders, and custom 1920x1080 wallpapers.',
  },
  {
    category: 'Optional Cloud Sync & Auth',
    name: 'Firebase Authentication & Cloud Firestore',
    purpose: 'User-initiated Google/Email backup & multi-device sync (isolated from this separate Admin Gmail portal).',
  },
  {
    category: 'AI & Daily Inspiration',
    name: 'Gemini API (@google/genai) via /api/inspiration',
    purpose: 'Server-proxied motivational quote generation for the Home Daily Digest with instant curated fallback.',
  },
  {
    category: 'Weather & Geocoding',
    name: 'Open-Meteo APIs, Photon (Komoot) & ipwho.is / ipapi.co',
    purpose: 'Live forecast data (°C/°F, hourly/daily), global city autocomplete, reverse coordinates lookup, and coarse IP city detection.',
  },
  {
    category: 'Currency & Forex Rates',
    name: '/api/forex-rates (Multi-Source Aggregation)',
    purpose: 'Streaming Forex Majors, Open ER-API, Yahoo Finance spot quotes, @fawazahmed0/currency-api, and Frankfurter ECB fallback.',
  },
  {
    category: 'Network, DNS & Speed',
    name: 'ipify, Cloudflare Trace/DNS/Speed, ipinfo.io & Google Maps',
    purpose: 'Dual-stack IPv4/IPv6 inspection, ASN/security checks, interactive geolocation map, DNS latency, and edge bandwidth benchmarks.',
  },
  {
    category: 'Search & Favicons',
    name: 'Multi-Engine Handoff & /api/favicon Resolver',
    purpose: 'Direct query dispatch to Google, Bing, DuckDuckGo, or Baidu, plus SSRF-filtered HTML icon discovery with gstatic/DDG fallback.',
  },
];

const PAGE_SUMMARIES: PageSummaryItem[] = [
  {
    order: '01',
    name: 'Home Dashboard',
    route: '/home',
    summary:
      'The calm centerpiece start page featuring a customizable Brand Signature / time-aware greeting, precision live Clock, Zodiac & Calendar Progress readout, Multi-Engine Search Bar, Live Weather Widget, and the 4-card Daily Digest (Life Tips, Gentle Reminders, Quick Humor, and Daily Quote).',
    highlights: [
      'Time-aware greeting (Good Morning / Afternoon / Evening) or user-authored Custom Board Name',
      'Instant switching between Google, Bing, DuckDuckGo, and Baidu search engines',
      '4-card Daily Digest delivering practical tips, mindful reminders, light humor, and Gemini/curated quotes',
    ],
  },
  {
    order: '02',
    name: 'Bookmarks & Quick Links',
    route: '/bookmarks',
    summary:
      'A categorized visual link launcher organizing everyday websites across AI tools, office suites, entertainment, developer resources, and custom personal folders with automatic favicon resolution.',
    highlights: [
      'Server-side /api/favicon resolver automatically fetches crisp site icons',
      'Add, edit, categorize, and reorder custom shortcuts stored locally',
      'One-click launch into clean new browser tabs without visual clutter',
    ],
  },
  {
    order: '03',
    name: 'Calendar & Regional Holidays',
    route: '/calendar',
    summary:
      'Interactive monthly planner combining personal schedules, timed reminders, color-coded event badges, and multi-country public holiday tracking in a clean grid.',
    highlights: [
      'Auto-detects or lets users combine public holidays across multiple countries',
      'Create, edit, and filter personal events and timed reminders locally',
      'Instant month navigation and clear today/upcoming overview',
    ],
  },
  {
    order: '04',
    name: 'Calculator & Currency Converter',
    route: '/calculator',
    summary:
      'Dual-purpose calculation workbench pairing a Standard & Scientific math calculator with a real-time global Currency Converter backed by live market exchange rates and manual rate overrides.',
    highlights: [
      'Live USD/EUR/GBP/JPY/CNY and 150+ global currency conversions via /api/forex-rates',
      'Manual custom exchange rate mode for offline or fixed-rate scenarios',
      'Full calculation history with copyable results',
    ],
  },
  {
    order: '05',
    name: 'To-Do List',
    route: '/todo',
    summary:
      'Full-height structured task workspace organized into custom sections with priorities, completion tracking, collapsible sidebar, and durable multi-layer browser persistence.',
    highlights: [
      'Drag-and-drop task webcard reordering so items stay right where you place them',
      'Custom sections, priority tags, active/completed filters, and quick inline editing',
      'Saved durably across localStorage, IndexedDB, OPFS, and CacheStorage',
    ],
  },
  {
    order: '06',
    name: 'Notes',
    route: '/notes',
    summary:
      'Distraction-free rich-text notebook powered by TipTap v3, supporting organized notebook sections, formatted notes, instant search, and flexible spatial arrangement.',
    highlights: [
      'Drag-and-drop note webcards to pin or arrange cards in your preferred order',
      'Rich formatting toolbar (headings, bold, italic, underline, bullet/numbered lists, tasks)',
      'Zero cloud lock-in with durable local browser storage and optional Cloud Sync',
    ],
  },
  {
    order: '07',
    name: 'IP Address & Connection Diagnostics',
    route: '/ip',
    summary:
      'Live network diagnostics dashboard detecting public IPv4 and IPv6 addresses, ISP/ASN metadata, timezone, proxy/VPN security hints, DNS resolution latency, and interactive map location.',
    highlights: [
      'Multi-provider verification (ipify, Cloudflare Trace, ipwho.is, ipapi.co, ipinfo.io)',
      'Interactive Google Maps geolocation preview with privacy-conscious granularity',
      'Live Cloudflare DNS-over-HTTPS health and resolver timing checks',
    ],
  },
  {
    order: '08',
    name: 'Broadband Speed Test',
    route: '/speed',
    summary:
      'Browser-native network performance benchmark testing real download bandwidth, upload throughput, ping latency, jitter, and overall connection quality ratings via Cloudflare edge servers.',
    highlights: [
      'Multi-step staged payload transfers measuring sustained Mbps without Flash or plugins',
      'Ping & jitter stability telemetry displayed in a clean radial gauge',
      'Connection quality breakdown suitable for streaming, video calls, and gaming checks',
    ],
  },
  {
    order: '09',
    name: 'Settings Console',
    route: '/settings',
    summary:
      'Comprehensive customization hub organized into 8 focused sub-pages: General, Color, Wallpaper, Text, Browser, Download App (PWA), Weather, and About Us.',
    highlights: [
      'General: Custom Board Name, 24 Languages, Light/Dark/Glass card styles, JSON Backup/Restore Point, Cloud Auto-Backup, Factory Reset',
      'Appearance (Color, Wallpaper & Text): Curated solids/gradients, 1920x1080 presets, custom IndexedDB wallpapers, custom typography colors',
      'Weather, Browser & App: Location/unit/forecast mode, default search engine, one-click PWA install, and zero-data-collection pledge',
    ],
  },
  {
    order: '10',
    name: 'Legal & Info Pages',
    route: '/about · /privacy · /terms · /contact',
    summary:
      'Full 24-language transparency pages detailing GeekTabs’ mission, explicit No-Data-Collection & Local-First Privacy policy, Terms of Service, optional Cloud Sync isolation, and support contact workflow.',
    highlights: [
      'Explicit commitment: GeekTabs never collects, profiles, or sells user workspace data',
      'Clear disclosure of optional third-party utility lookups, AdSense cookies, and Cloud Sync',
      'Interactive mail-composer contact form routed to support@geektabs.com',
    ],
  },
];

const WHY_USE_ITEMS: WhyUseItem[] = [
  {
    title: 'One Calm Start Page',
    badge: 'Focus First',
    description:
      'Replace fragmented browser extensions and dozens of open utility tabs with one cohesive, distraction-free command center for search, bookmarks, calendar, notes, tasks, weather, calculator, and network tools.',
  },
  {
    title: 'No Data Collection & True Local-First Privacy',
    badge: 'Privacy Guarantee',
    description:
      'GeekTabs never collects, tracks, profiles, or sells your bookmarks, searches, notes, tasks, or calendar events. Everything runs locally on your device without mandatory sign-up—and optional Cloud Sync is strictly opt-in and isolated to your account.',
  },
  {
    title: 'Built for 24 Languages Worldwide',
    badge: 'Global Ready',
    description:
      'Every user-facing page, widget, tool guide, setting, and legal disclosure supports 24 languages natively (including English, Chinese Simplified/Traditional, Spanish, French, German, Japanese, Korean, and European/Asian locales).',
  },
  {
    title: 'Practical Pro Tools',
    badge: 'All-in-One Utility',
    description:
      'Real-time multi-source forex conversion, scientific math, multi-country holidays, rich TipTap notes, drag-and-drop tasks, dual-stack IP diagnostics, and Cloudflare speed testing in seconds without paywalls.',
  },
  {
    title: 'Aesthetic Freedom & Portable Backups',
    badge: 'Yours to Keep',
    description:
      'Switch modes between Light, Dark, and Frosted Glass webcards, custom typography colors, and crisp wallpapers. Export a complete JSON restore point anytime or install GeekTabs as a standalone offline-ready PWA.',
  },
];

const GITBOOK_SECTIONS = [
  { id: 'overview', label: '1. What is GeekTabs?', icon: BookOpen },
  { id: 'tech-stack', label: '2. Stack and Sources', icon: Cpu },
  { id: 'privacy-auth', label: '3. Privacy, Storage & Auth', icon: ShieldCheck },
  { id: 'page-summary', label: '4. Page by Page', icon: Layers },
  { id: 'why-geektabs', label: '5. Why Use GeekTabs?', icon: Sparkles },
] as const;

type SectionId = (typeof GITBOOK_SECTIONS)[number]['id'];

export default function AdminTab({ onNavigate }: AdminTabProps) {
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('overview');

  useEffect(() => {
    warmAdminPopupResolver();
    const unsubscribe = onAuthStateChanged(adminAuth, async (currentUser) => {
      if (currentUser) {
        if (isAuthorizedAdminUser(currentUser)) {
          setAdminUser(currentUser);
          setAuthError(null);
        } else {
          try {
            await signOutAdmin();
          } catch {
            // Ignore sign-out cleanup error
          }
          setAdminUser(null);
          setAuthError(
            'Access denied. Only the authorized owner Google account can sign in to the Admin Portal.'
          );
        }
      } else {
        setAdminUser(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const handleAdminGoogleSignIn = async () => {
    if (isSigningIn) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setAuthError('You appear to be offline. Please check your internet connection and try again.');
      return;
    }

    setIsSigningIn(true);
    setAuthError(null);

    try {
      const user = await signInAdminWithGoogle();
      setAdminUser(user);
      setActiveSection('overview');
    } catch (err: any) {
      const code = err?.code || '';
      if (err?.message === 'UNAUTHORIZED_ADMIN_ACCOUNT') {
        setAdminUser(null);
        setAuthError(
          'Access denied. This account is not authorized to enter the Admin Portal.'
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completion.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError(
          'Network error while connecting to Google Sign-In. Please check your internet connection or disable any tracker/ad blocker for Google Auth, then try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not authorized in Firebase Authentication settings yet.');
      } else {
        setAuthError('Unable to verify Admin Google session. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAdminSignOut = async () => {
    try {
      await signOutAdmin();
      setAdminUser(null);
      setAuthError(null);
    } catch {
      setAuthError('Failed to sign out of Admin session cleanly. Please retry.');
    }
  };

  // Gate 1: Signed-out / Unauthorized gate (no email exposed in login window)
  if (!authReady || !adminUser) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-24 pb-16 flex-1 flex flex-col justify-center">
        <div className="mb-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-black/10 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer backdrop-blur-md"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
        </div>

        <section className="rounded-3xl bg-white/95 dark:bg-[#0f1520]/95 border border-black/10 dark:border-white/15 shadow-2xl backdrop-blur-xl p-6 sm:p-10 space-y-6 text-slate-900 dark:text-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/25">
              <Lock size={22} />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Internal Admin Reference
              </p>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                GeekTabs Admin Portal
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                This login is for website owner and admins used only.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
            >
              <ShieldAlert size={18} className="shrink-0 mt-0.5 text-rose-500" />
              <div className="space-y-1">
                <p className="font-bold">Admin Authorization Required</p>
                <p className="leading-relaxed">{authError}</p>
              </div>
            </div>
          )}

          {!authReady ? (
            <div className="py-4 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
              Checking Admin session...
            </div>
          ) : (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleAdminGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
              style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{isSigningIn ? 'Verifying Google Account...' : 'Continue with Google'}</span>
            </button>
          )}
        </section>
      </div>
    );
  }

  // Gate 2: Authenticated Admin GitBook Reference Console (Single-tab view, uniform card height)
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-22 sm:pt-24 pb-16 flex-1 flex flex-col text-slate-900 dark:text-slate-100">
      {/* Top Admin Header Card */}
      <div className="rounded-3xl bg-white/95 dark:bg-[#0e141f]/95 border border-black/10 dark:border-white/15 shadow-xl backdrop-blur-xl p-5 sm:p-6 mb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-[11px] font-extrabold uppercase tracking-wider">
              <BookOpen size={12} />
              Admin GitBook Reference
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              <CheckCircle2 size={12} />
              Verified Admin
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Geektabs Gitbook Guide
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Internal product reference covering architecture, technology sources, every page from Home to Settings, and why people choose GeekTabs.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
              style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main GitBook Two-Column Documentation Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Sticky Left GitBook Table of Contents (No Search, No Session Isolation Box) */}
        <aside className="lg:sticky lg:top-20 rounded-3xl bg-white/95 dark:bg-[#0e141f]/95 border border-black/10 dark:border-white/15 shadow-lg backdrop-blur-xl p-4">
          <nav aria-label="GitBook sections" className="space-y-1">
            <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Table of Contents
            </p>
            {GITBOOK_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                  style={isActive ? { color: '#ffffff', WebkitTextFillColor: '#ffffff' } : undefined}
                >
                  <Icon size={14} className="shrink-0" />
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Documentation Content Pane — Full page height with no inner right-side scrollbar */}
        <section className="rounded-3xl bg-white/95 dark:bg-[#0e141f]/95 border border-black/10 dark:border-white/15 shadow-lg backdrop-blur-xl p-6 sm:p-8 min-h-[760px] md:min-h-[1260px] flex flex-col">
          {activeSection === 'overview' && (
            <div className="space-y-5 flex-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                <BookOpen size={15} />
                <span>1 · Overview</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                What is GeekTabs?
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                <strong>GeekTabs</strong> is a minimalist, privacy-first browser start page and all-in-one personal productivity dashboard. Instead of scattering daily workflows across dozens of disconnected tabs and heavy extensions, GeekTabs unifies fast web search, visual bookmarks, live local weather, a Daily Digest inspiration feed, a multi-country holiday calendar, a scientific & live forex calculator, drag-and-drop To-Do and Notes workspaces, IP/DNS diagnostics, and broadband speed testing inside a calm, aesthetic workspace.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Core Surfaces
                  </p>
                  <p className="text-lg font-black mt-1">10 Integrated Routes</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Home, Bookmarks, Calendar, Calculator, To-Do, Notes, IP, Speed, Settings & Legal Info.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Localization
                  </p>
                  <p className="text-lg font-black mt-1">24 User Languages</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Full UI, widgets, tool guides, settings, and privacy pages localized across 24 languages.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Privacy Model
                  </p>
                  <p className="text-lg font-black mt-1">No Data Collection</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Local-first browser storage by default, with optional opt-in Firebase Cloud Sync.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'tech-stack' && (
            <div className="space-y-5 flex-1">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    <Cpu size={15} />
                    <span>2 · Stack and Sources</span>
                  </div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    Stack and Sources
                  </h2>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {TECH_SOURCES.length} modules
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {TECH_SOURCES.map((item) => (
                  <div
                    key={item.category}
                    className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <Server size={12} />
                      <span>{item.category}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'privacy-auth' && (
            <div className="space-y-5 flex-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  <ShieldCheck size={15} />
                  <span>3 · Privacy & Persistence</span>
                </div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  Data Collection Policy, Durable Storage & Auth Separation
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck size={16} className="shrink-0" />
                    <span>No User Data Collection</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    GeekTabs explicitly commits across Privacy Policy, About Us, and Settings (all 24 languages) that it does not collect, track, profile, or sell user searches, bookmarks, notes, tasks, or calendar items.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                    <Database size={16} className="text-indigo-500 shrink-0" />
                    <span>4-Layer Local Persistence</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Workspaces persist across <span className="font-mono">localStorage</span>, <span className="font-mono">IndexedDB</span>, <span className="font-mono">OPFS</span>, and <span className="font-mono">CacheStorage</span> with revision timestamps plus manual JSON restore point export/import.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-[13px] whitespace-nowrap text-sky-800 dark:text-sky-200">
                    <Cloud size={15} className="text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>User Cloud vs. Admin Auth</span>
                  </div>
                  <p className="text-xs text-sky-900/85 dark:text-sky-100/85 leading-relaxed">
                    User Cloud Sync uses the default Firebase Auth app for personal backups. This Admin portal runs on an isolated secondary Firebase app (<span className="font-mono">{ADMIN_APP_NAME}</span>) locked strictly to the authorized owner Google account.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'page-summary' && (
            <div className="space-y-5 flex-1">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    <Layers size={15} />
                    <span>4 · Page by Page</span>
                  </div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    Page by Page
                  </h2>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {PAGE_SUMMARIES.length} pages
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {PAGE_SUMMARIES.map((page) => (
                  <div
                    key={page.order}
                    className="p-4 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-2 flex flex-col"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-black">
                          {page.order}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {page.name}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                        {page.route}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {page.summary}
                    </p>
                    <ul className="space-y-1 pt-0.5 text-[11.5px] text-slate-600 dark:text-slate-400 list-disc pl-4">
                      {page.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'why-geektabs' && (
            <div className="space-y-5 flex-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  <Sparkles size={15} />
                  <span>5 · Value Proposition</span>
                </div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  Why Should People Use GeekTabs?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Core positioning narrative and user benefits to reference across landing copy, onboarding, and partner outreach.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {WHY_USE_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="p-5 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Compass size={16} className="text-indigo-500 shrink-0" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
