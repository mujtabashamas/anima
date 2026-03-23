'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import {
  RiHeartPulseLine, RiMoneyDollarCircleLine, RiListCheck2,
  RiHomeSmileLine, RiDatabase2Line, RiTimeLine, RiArrowRightLine,
  RiRobotLine, RiMoonLine, RiRunLine, RiCapsuleLine, RiRestaurantLine,
  RiEmotionLine, RiCheckboxCircleLine, RiBankLine, RiExchangeDollarLine,
  RiFlagLine, RiProjectorLine, RiShoppingBagLine, RiFilmLine,
  RiMenuLine, RiCloseLine,
} from 'react-icons/ri';

/* ── Scroll reveal ─────────────────────────── */
function useReveal(t = 0.15) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); obs.disconnect(); } }, { threshold: t });
    obs.observe(el); return () => obs.disconnect();
  }, [t]);
  return [ref, v];
}
function R({ children, className = '', delay = 0 }) {
  const [ref, v] = useReveal();
  return <div ref={ref} className={`transition-all duration-700 ease-out ${v ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
function Eyebrow({ children, center, light }) {
  return (
    <div className={`flex items-center gap-3 mb-6 ${center ? 'justify-center' : ''}`}>
      <span className="w-8 h-[1px]" style={{ backgroundColor: '#ff1a1a' }} />
      <span className="text-xs font-medium uppercase tracking-[0.2em]" style={{ color: light ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.35)' }}>{children}</span>
      {center && <span className="w-8 h-[1px]" style={{ backgroundColor: '#ff1a1a' }} />}
    </div>
  );
}

/* ── Data ──────────────────────────────────── */
const DOMAINS = [
  { icon: RiHeartPulseLine, title: 'Health & Wellness', desc: 'Sleep tracking, habits, meal planning, mood journal, supplements, and workout logs — everything your body needs, measured.' },
  { icon: RiMoneyDollarCircleLine, title: 'Finance', desc: 'Accounts, transactions, budgets, bills, subscriptions, and wishlist. Know where every dollar goes.' },
  { icon: RiListCheck2, title: 'Productivity', desc: 'To-do lists, projects, goals, planner, courses, and brain dumps. From idea to execution.' },
  { icon: RiHomeSmileLine, title: 'Home & Lifestyle', desc: 'Beauty routines, cleaning schedules, shopping lists, wardrobe, travel plans, and watchlist.' },
  { icon: RiDatabase2Line, title: 'Knowledge Base', desc: 'Upload documents, build personal knowledge, and chat with your files using AI.' },
  { icon: RiTimeLine, title: 'Time Blocking', desc: 'Plan your day hour by hour. Assign activities to time slots. Own your schedule.' },
];

const STATS = [
  { value: '44', label: 'Database Tables' },
  { value: '6', label: 'Life Domains' },
  { value: '31', label: 'API Endpoints' },
  { value: '1', label: 'You' },
];

const MODULES = [
  { icon: RiMoonLine, title: 'Sleep Tracker' },
  { icon: RiCheckboxCircleLine, title: 'Habit Tracker' },
  { icon: RiRestaurantLine, title: 'Meal Planner' },
  { icon: RiEmotionLine, title: 'Mood Journal' },
  { icon: RiCapsuleLine, title: 'Supplements' },
  { icon: RiRunLine, title: 'Workouts' },
  { icon: RiBankLine, title: 'Accounts' },
  { icon: RiExchangeDollarLine, title: 'Transactions' },
  { icon: RiFlagLine, title: 'Goals' },
  { icon: RiProjectorLine, title: 'Projects' },
  { icon: RiShoppingBagLine, title: 'Shopping List' },
  { icon: RiFilmLine, title: 'Watchlist' },
];

/* ── Page ──────────────────────────────────── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => { const fn = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn); }, []);
  useEffect(() => { setTimeout(() => setHeroReady(true), 150); }, []);

  const nav = [['#domains', 'Domains'], ['#modules', 'Modules'], ['#about', 'About']];

  return (
    <div className="min-h-screen font-display" style={{ backgroundColor: '#050505', color: '#f5f5f5' }}>

      {/* ═══ NAV ═══ */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'backdrop-blur-2xl' : ''}`}
        style={{ backgroundColor: scrolled ? 'rgba(5,5,5,0.92)' : 'transparent', borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
        <nav className="max-w-[1440px] mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-white">
              <img src="/logo.png" alt="" className="w-full h-full object-contain p-0.5" />
            </div>
            <span className="text-base font-bold tracking-wide"><span style={{ color: '#ff1a1a' }}>AI</span><span style={{ color: '#ffffff' }}>OVIX</span> <span style={{ color: 'rgba(255,255,255,0.4)' }}>ANIMA</span></span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            {nav.map(([href, label]) => (
              <a key={href} href={href} className="text-sm font-medium transition-colors duration-300 hover:text-white" style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-full transition-all duration-300" style={{ backgroundColor: '#ff1a1a' }}>
              Get Started <RiArrowRightLine size={16} />
            </Link>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {mobileMenu ? <RiCloseLine size={24} /> : <RiMenuLine size={24} />}
            </button>
          </div>
        </nav>
        {mobileMenu && (
          <div className="md:hidden px-6 py-6 space-y-4" style={{ backgroundColor: '#0a0a0a', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {nav.map(([h, l]) => (<a key={h} href={h} onClick={() => setMobileMenu(false)} className="block text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{l}</a>))}
            <Link href="/login" className="block text-sm font-bold text-white px-4 py-2 rounded-full text-center" style={{ backgroundColor: '#ff1a1a' }}>Get Started</Link>
          </div>
        )}
      </header>

      {/* ═══ HERO ═══ */}
      <section className="h-screen min-h-[650px] relative flex items-center overflow-hidden" style={{ backgroundColor: '#050505' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(255,26,26,0.07), transparent)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: 'linear-gradient(to top, #050505, transparent)' }} />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 w-full">
          <div className={`transition-all duration-700 ${heroReady ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`} style={{ transitionDelay: '200ms' }}>
            <Eyebrow light>Personal Life Operating System</Eyebrow>
          </div>
          <h1 className="font-bold mb-8" style={{ fontSize: 'clamp(2.5rem, 8vw, 7.5rem)', lineHeight: 0.9, letterSpacing: '-0.02em' }}>
            <span className={`block transition-all duration-700 ${heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`} style={{ color: '#fff', transitionDelay: '300ms' }}>Your entire life.</span>
            <span className={`block transition-all duration-700 ${heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`} style={{ color: 'rgba(255,255,255,0.4)', transitionDelay: '450ms' }}>One system.</span>
            <span className={`block transition-all duration-700 ${heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`} style={{ color: '#ff1a1a', textShadow: '0 0 80px rgba(255,26,26,0.35)', transitionDelay: '600ms' }}>Zero friction.</span>
          </h1>
          <p className={`text-lg md:text-xl max-w-2xl leading-relaxed mb-12 transition-all duration-700 ${heroReady ? 'opacity-100' : 'opacity-0'}`} style={{ color: 'rgba(255,255,255,0.6)', transitionDelay: '700ms' }}>
            Health, finance, productivity, lifestyle — tracked, optimized, and connected. Anima is the operating system for people who take their life seriously.
          </p>
          <div className={`flex flex-col sm:flex-row gap-4 items-start transition-all duration-700 ${heroReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: '850ms' }}>
            <Link href="/login" className="group inline-flex items-center gap-3 px-8 py-4 rounded-full text-white font-semibold text-sm transition-all duration-300"
              style={{ backgroundColor: '#ff1a1a', boxShadow: '0 0 30px rgba(255,26,26,0.25)' }}>
              Get Started — Free
              <RiArrowRightLine size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <a href="#domains" className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-sm text-white transition-all duration-300 hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
              Explore Domains
            </a>
          </div>
        </div>
        <div className={`absolute bottom-12 inset-x-0 flex flex-col items-center transition-all duration-700 ${heroReady ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '1400ms' }}>
          <div className="w-5 h-8 rounded-full flex items-start justify-center p-1" style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
            <div className="w-1 h-2 rounded-full animate-bounce" style={{ backgroundColor: '#ff1a1a' }} />
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="py-20" style={{ backgroundColor: '#050505' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '3rem' }}>
            {STATS.map(({ value, label }, i) => (
              <R key={label} delay={i * 80}>
                <p className="text-4xl md:text-5xl font-bold mb-2" style={{ color: '#ff1a1a' }}>{value}</p>
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</p>
              </R>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ DASHBOARD PREVIEW — Light ═══ */}
      <section className="py-28" style={{ backgroundColor: '#fafafa' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <R><Eyebrow center>Live Preview</Eyebrow></R>
            <R delay={80}><h2 className="font-bold text-4xl md:text-5xl mb-4" style={{ color: '#111', letterSpacing: '-0.02em' }}>Your command center</h2></R>
            <R delay={150}><p className="text-lg max-w-2xl mx-auto" style={{ color: '#666' }}>Everything to manage your life — at a glance.</p></R>
          </div>
          <R delay={200}>
            <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden" style={{ border: '1px solid #e5e5e5', boxShadow: '0 25px 60px rgba(0,0,0,0.1)' }}>
              <div className="flex items-center gap-2 px-4 py-3" style={{ backgroundColor: '#1a1a1a' }}>
                <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ff1a1a' }} /><div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#333' }} /><div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#333' }} /></div>
                <div className="flex-1 mx-8 h-5 rounded" style={{ backgroundColor: '#2a2a2a' }} />
              </div>
              <div className="flex" style={{ backgroundColor: '#fafafa' }}>
                <div className="w-44 flex-shrink-0 p-3 space-y-1 hidden sm:block" style={{ backgroundColor: '#0f0f0f', minHeight: '360px' }}>
                  {['Dashboard', 'Health', 'Finance', 'Productivity', 'Lifestyle', 'Knowledge', 'Schedule', 'AI Advisor'].map((item, i) => (
                    <div key={item} className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs" style={{ backgroundColor: i === 0 ? 'rgba(255,255,255,0.08)' : 'transparent', color: i === 0 ? '#fff' : 'rgba(255,255,255,0.35)' }}>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: i === 0 ? '#ff1a1a' : 'transparent' }} />{item}
                    </div>
                  ))}
                </div>
                <div className="flex-1 p-5">
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {[['Sleep', '7h 20m', 'Good'], ['Habits', '5/7', '71%'], ['Budget', '$1,240', 'On track'], ['Tasks', '12', '3 due']].map(([l, v, p]) => (
                      <div key={l} className="rounded-xl p-3" style={{ backgroundColor: '#fff', border: '1px solid #eee' }}>
                        <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: '#aaa' }}>{l}</p>
                        <p className="text-lg font-bold" style={{ color: '#111' }}>{v}</p>
                        <p className="text-xs font-semibold" style={{ color: '#ff1a1a' }}>{p}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {['Morning', 'Afternoon', 'Evening'].map(col => (
                      <div key={col} className="rounded-xl p-3" style={{ backgroundColor: '#fff', border: '1px solid #eee' }}>
                        <p className="text-[10px] uppercase tracking-wider mb-2" style={{ color: '#aaa' }}>{col}</p>
                        {[1, 2, 3].map(i => (
                          <div key={i} className="rounded-lg p-2 mb-1.5 flex items-center gap-2" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
                            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(255,26,26,0.08)' }}>
                              <RiCheckboxCircleLine size={10} style={{ color: '#ff1a1a' }} />
                            </div>
                            <div className="flex-1"><div className="h-1.5 rounded w-14 mb-1" style={{ backgroundColor: '#e5e5e5' }} /><div className="h-1 rounded w-9" style={{ backgroundColor: '#f0f0f0' }} /></div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl p-4 flex items-end gap-1.5 h-24" style={{ backgroundColor: '#fff', border: '1px solid #eee' }}>
                    {[35, 50, 40, 65, 55, 80, 70, 90, 75, 85, 95, 88].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t transition-all duration-500" style={{ height: `${h}%`, backgroundColor: i === 11 ? '#ff1a1a' : '#f0f0f0' }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </R>
        </div>
      </section>

      {/* ═══ DOMAINS — Dark ═══ */}
      <section id="domains" className="py-28 relative" style={{ backgroundColor: '#050505' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
          <div className="mb-16">
            <R><Eyebrow light>Domains</Eyebrow></R>
            <R delay={80}><h2 className="font-bold text-4xl md:text-5xl mb-4" style={{ letterSpacing: '-0.02em' }}>6 domains. One dashboard. <span style={{ color: '#ff1a1a' }}>Zero switching.</span></h2></R>
            <R delay={150}><p className="text-lg max-w-2xl" style={{ color: 'rgba(255,255,255,0.6)' }}>Everything you need to track, optimize, and control your life.</p></R>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DOMAINS.map(({ icon: Icon, title, desc }, i) => (
              <R key={title} delay={i * 60}>
                <div className="rounded-2xl p-7 transition-all duration-300 hover:-translate-y-0.5 cursor-default"
                  style={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.06)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,26,26,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(255,26,26,0.08)' }}>
                    <Icon size={20} style={{ color: '#ff1a1a' }} />
                  </div>
                  <h3 className="text-base font-bold mb-1.5" style={{ color: '#f5f5f5' }}>{title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#777' }}>{desc}</p>
                </div>
              </R>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MODULES — Light ═══ */}
      <section id="modules" className="py-28" style={{ background: 'linear-gradient(180deg, #fff 0%, #fafafa 100%)' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <R><Eyebrow center>Modules</Eyebrow></R>
            <R delay={80}><h2 className="font-bold text-4xl md:text-5xl mb-4" style={{ color: '#111', letterSpacing: '-0.02em' }}>
              Everything built in. <span style={{ color: '#ff1a1a' }}>Nothing extra.</span>
            </h2></R>
            <R delay={150}><p className="text-lg max-w-2xl mx-auto" style={{ color: '#666' }}>
              Each module is a full-featured tool — not a widget, not a shortcut. Real databases, real APIs, real power.
            </p></R>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {MODULES.map(({ icon: Icon, title }, i) => (
              <R key={title} delay={i * 40}>
                <div className="rounded-xl p-5 text-center transition-all duration-300 hover:-translate-y-0.5"
                  style={{ backgroundColor: '#fff', border: '1px solid #eee', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,26,26,0.25)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.08)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#eee'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 mx-auto" style={{ backgroundColor: 'rgba(255,26,26,0.08)' }}>
                    <Icon size={20} style={{ color: '#ff1a1a' }} />
                  </div>
                  <h3 className="text-sm font-bold" style={{ color: '#111' }}>{title}</h3>
                </div>
              </R>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA — Dark ═══ */}
      <section id="about" className="py-28" style={{ backgroundColor: '#050505' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-center">
          <R><h2 className="font-bold text-4xl md:text-5xl mb-6" style={{ letterSpacing: '-0.02em' }}>
            Stop scattering your life <br className="hidden md:block" />across 10 apps.
          </h2></R>
          <R delay={80}><p className="text-lg max-w-lg mx-auto mb-12" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Anima brings everything into one system you actually own. No Notion limits. No subscription walls. Your data, your rules.
          </p></R>
          <R delay={150}>
            <Link href="/login" className="group inline-flex items-center gap-3 px-10 py-4 rounded-full text-white font-semibold text-sm transition-all duration-300"
              style={{ backgroundColor: '#ff1a1a', boxShadow: '0 0 40px rgba(255,26,26,0.3)' }}>
              Get Started Now
              <RiArrowRightLine size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </R>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-8 flex items-center justify-between">
          <span className="text-sm font-bold tracking-wide"><span style={{ color: '#ff1a1a' }}>AI</span><span style={{ color: 'rgba(255,255,255,0.3)' }}>OVIX</span> <span style={{ color: 'rgba(255,255,255,0.15)' }}>ANIMA</span></span>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>Built by Developer. Powered by obsession.</p>
        </div>
      </footer>
    </div>
  );
}
