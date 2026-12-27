import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  ChevronDown,
  Cpu,
  Globe,
  KeyRound,
  Layers,
  ShieldCheck,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react'

interface LandingPageProps {
  onOpenAuth: (tab?: 'login' | 'register') => void
}

interface HeroVariant {
  id: string
  bg: string
  name: string
  spec: string
  mainImg: string
  sidekickImg: string
  sidekickName: string
}

const VARIANTS: HeroVariant[] = [
  { id: 'claude', bg: '#CC6E8F', name: 'Claude Code', spec: 'Multi-file Architect + Terminal Edits + 1 of 13', mainImg: '/agents/claude.jpg', sidekickImg: '/agents/codex.jpg', sidekickName: 'Codex CLI' },
  { id: 'codex', bg: '#8C78C9', name: 'Codex CLI', spec: 'OpenAI Sandbox + Instant Patches + 2 of 13', mainImg: '/agents/codex.jpg', sidekickImg: '/agents/cline.jpg', sidekickName: 'Cline' },
  { id: 'cline', bg: '#E0915E', name: 'Cline', spec: 'VS Code Strategist + Interactive Diffs + 3 of 13', mainImg: '/agents/cline.jpg', sidekickImg: '/agents/continue.jpg', sidekickName: 'Continue' },
  { id: 'continue', bg: '#CC6E8F', name: 'Continue', spec: 'IDE Autocomplete + Fast Context + 4 of 13', mainImg: '/agents/continue.jpg', sidekickImg: '/agents/aider.jpg', sidekickName: 'Aider' },
  { id: 'aider', bg: '#8C78C9', name: 'Aider', spec: 'Git Pair Programmer + Atomic Commits + 5 of 13', mainImg: '/agents/aider.jpg', sidekickImg: '/agents/opencode.jpg', sidekickName: 'OpenCode' },
  { id: 'opencode', bg: '#E0915E', name: 'OpenCode', spec: 'Terminal TUI + Provider-Agnostic + 6 of 13', mainImg: '/agents/opencode.jpg', sidekickImg: '/agents/goose.jpg', sidekickName: 'Goose' },
  { id: 'goose', bg: '#CC6E8F', name: 'Goose', spec: 'MCP Local Agent + Tool Extensions + 7 of 13', mainImg: '/agents/goose.jpg', sidekickImg: '/agents/qwen.jpg', sidekickName: 'Qwen Code' },
  { id: 'qwen', bg: '#8C78C9', name: 'Qwen Code', spec: 'Long-Context Analyst + Benchmarks + 8 of 13', mainImg: '/agents/qwen.jpg', sidekickImg: '/agents/roo.jpg', sidekickName: 'Roo Code' },
  { id: 'roo', bg: '#E0915E', name: 'Roo Code', spec: 'Multi-Mode Agent + Architect & Debug + 9 of 13', mainImg: '/agents/roo.jpg', sidekickImg: '/agents/kilo.jpg', sidekickName: 'Kilo Code' },
  { id: 'kilo', bg: '#CC6E8F', name: 'Kilo Code', spec: 'Orchestrator + Parallel Sub-Agents + 10 of 13', mainImg: '/agents/kilo.jpg', sidekickImg: '/agents/crush.jpg', sidekickName: 'Crush' },
  { id: 'crush', bg: '#8C78C9', name: 'Crush', spec: 'Go Terminal Agent + Zero Latency + 11 of 13', mainImg: '/agents/crush.jpg', sidekickImg: '/agents/deepseek.jpg', sidekickName: 'DeepSeek' },
  { id: 'deepseek', bg: '#E0915E', name: 'DeepSeek', spec: 'Reasoning Engine + Chain-of-Thought + 12 of 13', mainImg: '/agents/deepseek.jpg', sidekickImg: '/agents/mimo.jpg', sidekickName: 'MiMo Code' },
  { id: 'mimo', bg: '#CC6E8F', name: 'MiMo Code', spec: 'Lightweight Fork + OpenAI-Compatible + 13 of 13', mainImg: '/agents/mimo.jpg', sidekickImg: '/agents/claude.jpg', sidekickName: 'Claude Code' },
]

export function LandingPage({ onOpenAuth }: LandingPageProps) {
  const [index, setIndex] = useState(0)
  const [animState, setAnimState] = useState<'enter' | 'idle' | 'exit'>('enter')
  const dragStartX = useRef<number | null>(null)
  const [dragOffset, setDragOffset] = useState(0)

  const current = VARIANTS[index]

  const switchVariant = useCallback(
    (dir: 1 | -1) => {
      if (animState === 'exit') return
      setAnimState('exit')
      setTimeout(() => {
        setIndex((prev) => (prev + dir + VARIANTS.length) % VARIANTS.length)
        setAnimState('enter')
        setTimeout(() => setAnimState('idle'), 650)
      }, 380)
    },
    [animState]
  )

  // Initial entrance
  useEffect(() => {
    const t = setTimeout(() => setAnimState('idle'), 700)
    return () => clearTimeout(t)
  }, [])

  // Autoplay every 5.2s
  useEffect(() => {
    const timer = setInterval(() => {
      switchVariant(1)
    }, 5200)
    return () => clearInterval(timer)
  }, [switchVariant])

  // Keyboard ArrowLeft / ArrowRight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') switchVariant(1)
      if (e.key === 'ArrowLeft') switchVariant(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [switchVariant])

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    dragStartX.current = e.clientX
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return
    setDragOffset((e.clientX - dragStartX.current) * 0.35)
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return
    const dx = e.clientX - dragStartX.current
    dragStartX.current = null
    setDragOffset(0)
    if (dx < -60) switchVariant(1)
    else if (dx > 60) switchVariant(-1)
  }

  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F9F2E9] text-[#3E3A3C]">
    <main
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        backgroundColor: current.bg,
        transition: 'background-color 0.9s cubic-bezier(.25,.1,.25,1)',
      }}
      className="relative flex min-h-dvh w-full select-none flex-col justify-between overflow-hidden text-white"
    >
      {/* Subtle radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 45%, rgba(255,255,255,0.08), transparent 55%, rgba(40,0,30,0.18) 100%)',
        }}
      />

      {/* Top Nav */}
      <header
        style={{ backgroundColor: 'transparent', borderColor: 'transparent' }}
        className="relative z-20 flex h-20 items-center justify-between px-6 sm:px-12"
      >
        <div className="flex items-center gap-8">
          <span className="text-2xl font-light tracking-tight text-white">AIOrb</span>
          <nav
            style={{ backgroundColor: 'transparent', borderColor: 'transparent' }}
            className="hidden items-center gap-7 text-sm font-light text-white md:flex"
          >
            <span className="border-b border-white pb-0.5 font-normal">
              Home
            </span>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              Arena
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              23 Agents
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              Orb-Code
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-full border border-white/80 px-4 py-1.5 text-xs font-medium text-white transition-transform hover:scale-105"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#3A1830] transition-transform hover:scale-105"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Center Stage: Layered Typography + 3D Agent Mascots */}
      <div className="relative flex flex-1 items-center justify-center px-4">
        {/* Variant Pill (Top Right of Stage) */}
        <div className="absolute right-6 top-4 z-20 hidden text-right sm:right-12 md:block">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            23 AI Agents · Live Arena
          </span>
          <h2 className="mt-2 text-3xl font-normal tracking-tight">
            {current.name}
          </h2>
          <p className="mt-0.5 text-sm font-light text-white/85">
            {current.spec}
          </p>
        </div>

        {/* Description (Bottom Left of Stage) */}
        <p className="absolute bottom-8 left-6 z-20 hidden max-w-[300px] text-sm font-light leading-snug text-white/85 sm:left-12 lg:block">
          23 specialized AI coding &amp; reasoning agents competing live behind
          one OpenAI-compatible gateway. Watch them battle for your best answer.
        </p>

        {/* Giant Layer 1: "AI" BEHIND the Agent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[8%] top-[14%] z-[1] text-[130px] font-black leading-[0.75] tracking-tighter text-white/90 sm:text-[210px] lg:text-[260px]"
        >
          AI
        </div>

        {/* Contact Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[16%] z-[2] h-8 w-64 rounded-full sm:w-80"
          style={{
            background:
              'radial-gradient(closest-side, rgba(40,0,30,0.32), transparent)',
          }}
        />

        {/* Sidekick Agent (Slides out behind left) */}
        <div
          className={`relative z-[3] -mr-10 mt-14 hidden mix-blend-multiply transition-transform duration-700 sm:block ${
            animState === 'enter'
              ? 'translate-x-10 scale-75 opacity-0'
              : animState === 'exit'
                ? 'translate-x-10 scale-75 opacity-0'
                : '-rotate-12 translate-x-0 scale-100 opacity-100'
          }`}
        >
          <div className="h-40 w-40 lg:h-48 lg:w-48">
            <img
              src={current.sidekickImg}
              alt={current.sidekickName}
              className="h-full w-full object-contain mix-blend-multiply brightness-[1.1] contrast-[1.1]"
            />
          </div>
        </div>

        {/* Main Agent Figure (Drops in from top, falls out bottom) */}
        <div
          className="relative z-[4] mix-blend-multiply transition-transform duration-500 ease-out"
          style={{
            transform:
              animState === 'enter'
                ? 'translateY(-120vh)'
                : animState === 'exit'
                  ? 'translateY(110vh)'
                  : `translateX(${dragOffset}px) rotate(${dragOffset * 0.04}deg)`,
          }}
        >
          <div className="h-64 w-64 sm:h-80 sm:w-80 lg:h-96 lg:w-96">
            <img
              src={current.mainImg}
              alt={current.name}
              className="h-full w-full object-contain mix-blend-multiply brightness-[1.1] contrast-[1.1]"
            />
          </div>
        </div>

        {/* Giant Layer 2: "ORB" IN FRONT of the lower Agent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[12%] right-[6%] z-[6] text-[130px] font-black leading-[0.75] tracking-tighter text-white/90 sm:text-[210px] lg:text-[260px]"
        >
          ORB
        </div>

        {/* Arrow Controls under Figure */}
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
          <button
            type="button"
            onClick={() => switchVariant(-1)}
            aria-label="Previous agent"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white transition-transform hover:scale-110 hover:bg-white/30 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => switchVariant(1)}
            aria-label="Next agent"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white transition-transform hover:scale-110 hover:bg-white/30 active:scale-95"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom Commerce / Action Bar */}
      <footer className="relative z-20 flex h-20 items-center justify-between px-6 sm:px-12">
        <div className="hidden items-center gap-3 sm:flex">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-full bg-white/15 px-5 py-2.5 text-xs font-medium text-white transition-transform hover:scale-105 hover:bg-white/25"
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="rounded-full bg-white/15 px-5 py-2.5 text-xs font-medium text-white transition-transform hover:scale-105 hover:bg-white/25"
          >
            Sign Up
          </button>
        </div>

        <div className="text-center">
          <span className="text-xl font-medium tracking-tight sm:text-3xl">
            87+ Providers · 23 Agents
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenAuth('register')}
          className="rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#3A1830] shadow-lg transition-transform hover:scale-105"
        >
          Launch Arena →
        </button>
      </footer>
    </main>

      {/* Section 2: Workflow */}
      <section className="border-t-2 border-[#E6D9D2] bg-[#F5E6D9]/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="rounded-full border-2 border-[#3E3A3C] bg-[#a3e635] px-3 py-1 text-xs font-black uppercase text-[#3E3A3C]">
              How AIOrb Works
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#2B2829]">
              From Prompt to Winning Answer in 4 Steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Ask Anything', desc: 'Type your prompt once in the unified AIOrb Playground or via /v1 API.', color: '#22d3ee', text: '#3E3A3C', icon: Sparkles },
              { step: '02', title: '23 Agents Battle', desc: 'Claude, Codex, Cline, Qwen, DeepSeek & 18 more compete live in the arena.', color: '#ec4899', text: '#F9F2E9', icon: Swords },
              { step: '03', title: 'Best Model Wins', desc: 'The real responding model is evaluated, scored & crowned Winner.', color: '#a3e635', text: '#3E3A3C', icon: Bot },
              { step: '04', title: 'Unified /v1 Gateway', desc: 'Auto-failover, rate-limit protection & encrypted key vault built in.', color: '#FED41A', text: '#3E3A3C', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border-2 border-[#3E3A3C] bg-[#2B2829] p-5 text-[#F9F2E9] shadow-[0_5px_0_#3E3A3C]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      style={{ backgroundColor: item.color, color: item.text }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#3E3A3C]"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs font-bold text-[#716D71]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-black">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F9F2E9]/75">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Meet the Competitors */}
      <section className="border-t-2 border-[#E6D9D2] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="rounded-full border-2 border-[#3E3A3C] bg-[#22d3ee] px-3 py-1 text-xs font-black uppercase text-[#3E3A3C]">
              Meet the Competitors
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#2B2829]">
              Specialized AI Agents Ready to Battle
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {VARIANTS.slice(0, 12).map((agent) => (
              <div
                key={agent.id}
                className="flex flex-col items-center rounded-2xl border-2 border-[#3E3A3C] bg-white p-3 text-center shadow-[0_4px_0_#3E3A3C] transition-transform hover:-translate-y-1"
              >
                <img
                  src={agent.mainImg}
                  alt={agent.name}
                  className="h-20 w-20 rounded-xl object-cover mix-blend-multiply"
                />
                <p className="mt-2 text-xs font-black text-[#2B2829]">
                  {agent.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Why Choose AIOrb */}
      <section className="border-t-2 border-[#E6D9D2] bg-[#F5E6D9]/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="rounded-full border-2 border-[#3E3A3C] bg-[#ec4899] px-3 py-1 text-xs font-black uppercase text-[#F9F2E9]">
              Why Choose AIOrb
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#2B2829]">
              Built for Speed, Reliability &amp; Control
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Automatic Provider Failover', desc: 'Instant routing to the next healthy model when any provider hits a rate limit.', color: '#22d3ee', icon: Zap },
              { title: 'Encrypted Key Vault', desc: 'All API keys are encrypted at rest. Manage 87+ providers from one dashboard.', color: '#ec4899', icon: KeyRound },
              { title: 'Live 23-Agent Debate Arena', desc: 'Watch 23 specialized coding & reasoning agents compete on every prompt.', color: '#a3e635', icon: Swords },
              { title: '100% OpenAI-Compatible', desc: 'Point Cursor, Claude Code, Cline, or any OpenAI SDK at your /v1 endpoint.', color: '#fb7185', icon: Globe },
              { title: 'Smart Model Routing', desc: 'Automatically pick the fastest or deepest model for chat, code, or vision.', color: '#FED41A', icon: Cpu },
              { title: 'Invite-Only Orb-Code Access', desc: 'Protect your workspace with Orb-Code approval & live Admin Panel controls.', color: '#22d3ee', icon: Layers },
            ].map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border-2 border-[#3E3A3C] bg-white p-5 shadow-[0_4px_0_#3E3A3C]"
                >
                  <span
                    style={{ backgroundColor: f.color }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#3E3A3C] text-[#2B2829]"
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 text-base font-black text-[#2B2829]">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#716D71]">
                    {f.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 5: FAQ */}
      <section className="border-t-2 border-[#E6D9D2] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <span className="rounded-full border-2 border-[#3E3A3C] bg-[#FED41A] px-3 py-1 text-xs font-black uppercase text-[#3E3A3C]">
              FAQ
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#2B2829]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {[
              { q: 'What is AIOrb and how does it work?', a: 'AIOrb is a unified AI router and competitive Debate Arena aggregating free-tier and custom LLM providers behind one OpenAI-compatible /v1 endpoint.' },
              { q: 'How do I get an Orb-Code to register?', a: 'Click "Get Started", enter your email and password, and submit. The AIOrb team will send your unique ORB-XXXXXX code to your registered email.' },
              { q: 'Which coding agents are supported?', a: 'Claude Code, Codex CLI, Cline, Continue, Aider, OpenCode, Goose, Qwen Code, Roo Code, Kilo Code, Crush, DeepSeek, Cursor, and more.' },
            ].map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border-2 border-[#3E3A3C] bg-white shadow-[0_3px_0_#3E3A3C]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-black text-[#2B2829]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E6D9D2] px-5 py-3.5 text-xs leading-relaxed text-[#716D71]">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Final CTA & Footer */}
      <section className="border-t-2 border-[#E6D9D2] bg-[#2B2829] py-14 text-[#F9F2E9]">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
            Ready to Launch Your AIOrb Arena?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#F9F2E9]/75">
            Create your account, request your Orb-Code, and start routing across 87+ providers today.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#F9F2E9] bg-[#ec4899] px-6 py-3 text-sm font-black text-[#F9F2E9] shadow-[0_4px_0_#22d3ee]"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="rounded-2xl border-2 border-[#F9F2E9]/40 px-6 py-3 text-sm font-extrabold text-[#F9F2E9] hover:border-[#22d3ee]"
            >
              Login to Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
