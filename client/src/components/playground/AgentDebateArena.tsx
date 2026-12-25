import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Crown,
  RotateCcw,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react'

interface AgentDef {
  id: string
  name: string
  role: string
  color: string
  textColor: string
  image: string
  imgFilter?: string
  strength: string
  argument: (topic: string) => string
}

const COMPETITORS: AgentDef[] = [
  { id: 'claude', name: 'Claude Code', role: 'Anthropic Architect', color: '#F45191', textColor: '#FFFFFF', image: '/agents/claude.jpg', strength: 'Multi-file reasoning & clean architecture', argument: (t) => `For "${t}", a modular architecture with strict type safety delivers the most reliable result.` },
  { id: 'codex', name: 'Codex CLI', role: 'OpenAI Sandbox', color: '#22d3ee', textColor: '#29232B', image: '/agents/codex.jpg', strength: 'Fast sandboxed execution & instant patches', argument: (t) => `For "${t}", rapid iteration in an isolated sandbox ensures zero regressions.` },
  { id: 'cline', name: 'Cline', role: 'VS Code Strategist', color: '#a3e635', textColor: '#29232B', image: '/agents/cline.jpg', strength: 'Interactive diff review & step-by-step control', argument: (t) => `For "${t}", transparent step-by-step diffs guarantee high code quality.` },
  { id: 'continue', name: 'Continue', role: 'IDE Autocomplete', color: '#35B879', textColor: '#FFFFFF', image: '/agents/continue.jpg', strength: 'Inline autocomplete & fast context', argument: (t) => `For "${t}", real-time inline suggestions keep developer flow uninterrupted.` },
  { id: 'aider', name: 'Aider', role: 'Git Pair Programmer', color: '#FFBF42', textColor: '#29232B', image: '/agents/aider.jpg', strength: 'Atomic git commits & repo-wide context', argument: (t) => `For "${t}", pairing repo-map context with atomic git commits keeps history clean.` },
  { id: 'opencode', name: 'OpenCode', role: 'Terminal TUI', color: '#fb7185', textColor: '#FFFFFF', image: '/agents/opencode.jpg', strength: 'Provider-agnostic terminal workflow', argument: (t) => `For "${t}", a provider-agnostic TUI runs cleanly on any model.` },
  { id: 'goose', name: 'Goose', role: 'MCP Local Agent', color: '#F45191', textColor: '#FFFFFF', image: '/agents/goose.jpg', strength: 'Extensible MCP tool integrations', argument: (t) => `For "${t}", MCP server extensions connect your local tools seamlessly.` },
  { id: 'qwen', name: 'Qwen Code', role: 'Long-Context Analyst', color: '#35B879', textColor: '#FFFFFF', image: '/agents/qwen.jpg', strength: 'Deep codebase comprehension & benchmarks', argument: (t) => `For "${t}", analyzing the full dependency graph prevents hidden side effects.` },
  { id: 'roo', name: 'Roo Code', role: 'Multi-Mode Agent', color: '#fb7185', textColor: '#FFFFFF', image: '/agents/roo.jpg', strength: 'Switchable architect, coder & debugger modes', argument: (t) => `For "${t}", switching between architect and debugger modes solves issues faster.` },
  { id: 'kilo', name: 'Kilo Code', role: 'Orchestrator', color: '#FFBF42', textColor: '#29232B', image: '/agents/kilo.jpg', strength: 'Parallel sub-agent task splitting', argument: (t) => `For "${t}", splitting work across parallel sub-agents maximizes speed.` },
  { id: 'crush', name: 'Crush', role: 'Go Terminal Agent', color: '#22d3ee', textColor: '#29232B', image: '/agents/crush.jpg', strength: 'Lightweight Go binary performance', argument: (t) => `For "${t}", a fast Go-based terminal agent keeps latency near zero.` },
  { id: 'deepseek', name: 'DeepSeek', role: 'Reasoning Engine', color: '#F45191', textColor: '#FFFFFF', image: '/agents/deepseek.jpg', strength: 'Cost-efficient deep reasoning chains', argument: (t) => `For "${t}", structured chain-of-thought verification catches edge cases early.` },
  { id: 'mimo', name: 'MiMo Code', role: 'Lightweight Fork', color: '#a3e635', textColor: '#29232B', image: '/agents/mimo.jpg', strength: 'Ultra-lightweight OpenAI-compatible flow', argument: (t) => `For "${t}", a lightweight OpenAI-compatible setup keeps things snappy.` },
  { id: 'atom', name: 'AtomCode', role: 'Rust Agent', color: '#fb7185', textColor: '#FFFFFF', image: '/agents/aider.jpg', imgFilter: 'hue-rotate(140deg) saturate(1.25)', strength: 'Memory-safe Rust execution', argument: (t) => `For "${t}", memory-safe Rust tooling ensures rock-solid reliability.` },
  { id: 'openclaw', name: 'OpenClaw', role: 'Personal Assistant', color: '#FFBF42', textColor: '#29232B', image: '/agents/opencode.jpg', imgFilter: 'hue-rotate(200deg) saturate(1.3)', strength: 'Multi-channel messaging integration', argument: (t) => `For "${t}", seamless messaging across channels keeps you connected.` },
  { id: 'hermes', name: 'Hermes', role: 'Self-Improving', color: '#22d3ee', textColor: '#29232B', image: '/agents/claude.jpg', imgFilter: 'hue-rotate(190deg) saturate(1.25)', strength: 'Persistent memory & skill learning', argument: (t) => `For "${t}", persistent memory lets the agent improve with every run.` },
  { id: 'pi', name: 'Pi', role: 'Minimal Harness', color: '#F45191', textColor: '#FFFFFF', image: '/agents/codex.jpg', imgFilter: 'hue-rotate(120deg) saturate(1.3)', strength: 'Minimalist extensible harness', argument: (t) => `For "${t}", a minimal extensible harness avoids unnecessary complexity.` },
  { id: 'reasonix', name: 'Reasonix', role: 'Prefix Caching', color: '#35B879', textColor: '#FFFFFF', image: '/agents/cline.jpg', imgFilter: 'hue-rotate(90deg) saturate(1.25)', strength: 'Prefix caching for long sessions', argument: (t) => `For "${t}", prefix caching keeps long reasoning sessions fast and affordable.` },
  { id: 'zcode', name: 'ZCode', role: 'GLM Specialist', color: '#fb7185', textColor: '#FFFFFF', image: '/agents/aider.jpg', imgFilter: 'hue-rotate(260deg) saturate(1.25)', strength: 'Bilingual GLM model precision', argument: (t) => `For "${t}", GLM-optimized routing delivers crisp multilingual results.` },
  { id: 'zero', name: 'Zero', role: 'Durable Sessions', color: '#FFBF42', textColor: '#29232B', image: '/agents/opencode.jpg', imgFilter: 'hue-rotate(300deg) saturate(1.25)', strength: 'Durable permissions & session safety', argument: (t) => `For "${t}", durable session permissions keep every action safe.` },
  { id: 'dyad', name: 'Dyad', role: 'Desktop App Builder', color: '#22d3ee', textColor: '#29232B', image: '/agents/claude.jpg', imgFilter: 'hue-rotate(80deg) saturate(1.25)', strength: 'Rapid desktop app generation', argument: (t) => `For "${t}", generating a complete desktop app in seconds wins.` },
  { id: 'cursor', name: 'Cursor', role: 'AI-First Editor', color: '#F45191', textColor: '#FFFFFF', image: '/agents/codex.jpg', imgFilter: 'hue-rotate(45deg) saturate(1.25)', strength: 'AI-native editor predictions', argument: (t) => `For "${t}", AI-native multi-line predictions accelerate every edit.` },
  { id: 'generic', name: 'OpenAI Client', role: 'Universal SDK', color: '#a3e635', textColor: '#29232B', image: '/agents/cline.jpg', imgFilter: 'hue-rotate(180deg) saturate(1.25)', strength: 'Universal /v1 API compatibility', argument: (t) => `For "${t}", standard /v1 API compatibility works everywhere.` },
]

type BattlePhase = 'idle' | 'battling' | 'judging' | 'finished'

export function AgentDebateArena({
  externalPrompt,
  isChatStreaming = false,
  latestAssistantContent = '',
  latestAssistantModel = '',
}: {
  externalPrompt?: string
  isChatStreaming?: boolean
  latestAssistantContent?: string
  latestAssistantModel?: string
}) {
  const [topic, setTopic] = useState('Best architecture for our AI app')
  const [selectedIds] = useState<string[]>(
    COMPETITORS.map((c) => c.id)
  )
  const [phase, setPhase] = useState<BattlePhase>('idle')
  const [activeIdx, setActiveIdx] = useState(0)
  const [winnerId, setWinnerId] = useState<string | null>(null)
  const [scores, setScores] = useState<Record<string, number>>({})
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [battleDurationMs, setBattleDurationMs] = useState(0)
  const startTimeRef = useRef<number>(0)

  const activeCompetitors = COMPETITORS.filter((c) =>
    selectedIds.includes(c.id)
  )

  // Sync with main Playground chat input
  useEffect(() => {
    if (!externalPrompt) return
    setTopic(externalPrompt)
    startTimeRef.current = Date.now()
    setWinnerId(null)
    setScores({})
    setActiveIdx(0)
    setPhase('battling')
  }, [externalPrompt])

  // Drive battle & judging progression synced to real streaming state
  useEffect(() => {
    if (phase === 'battling') {
      if (isChatStreaming) {
        const timer = setTimeout(() => {
          setActiveIdx((prev) =>
            activeCompetitors.length > 0
              ? (prev + 1) % activeCompetitors.length
              : 0
          )
        }, 350)
        return () => clearTimeout(timer)
      } else {
        setPhase('judging')
      }
    }

    if (phase === 'judging') {
      const timer = setTimeout(() => {
        if (activeCompetitors.length === 0) {
          setPhase('idle')
          return
        }
        const text = (latestAssistantContent || topic).toLowerCase()
        const modelStr = (latestAssistantModel || '').toLowerCase()
        const generatedScores: Record<string, number> = {}

        // Match the actual responding model to its corresponding agent
        const matchedAgent = activeCompetitors.find((c) => {
          const key = c.id.toLowerCase()
          if (modelStr.includes(key)) return true
          if (key === 'codex' && (modelStr.includes('gpt') || modelStr.includes('openai'))) return true
          if (key === 'claude' && modelStr.includes('anthropic')) return true
          if (key === 'qwen' && modelStr.includes('qwen')) return true
          if (key === 'deepseek' && modelStr.includes('deepseek')) return true
          return false
        })

        let bestId = matchedAgent?.id ?? activeCompetitors[0].id
        let bestScore = -1

        activeCompetitors.forEach((c, idx) => {
          if (c.id === bestId && matchedAgent) {
            generatedScores[c.id] = 98
            bestScore = 98
            return
          }
          const base = 78 + ((text.length + idx * 7) % 15)
          generatedScores[c.id] = base
          if (!matchedAgent && base > bestScore) {
            bestScore = base
            bestId = c.id
          }
        })

        setScores(generatedScores)
        setWinnerId(bestId)
        setBattleDurationMs(
          Math.max(800, Date.now() - (startTimeRef.current || Date.now()))
        )
        setPhase('finished')
      }, 450)
      return () => clearTimeout(timer)
    }
  }, [phase, activeIdx, isChatStreaming, activeCompetitors.length, latestAssistantContent, latestAssistantModel, topic])

  const resetBattle = () => {
    setPhase('idle')
    setWinnerId(null)
    setScores({})
    setExpandedId(null)
  }

  const winner = activeCompetitors.find((c) => c.id === winnerId) ?? null
  const rankedCompetitors = [...activeCompetitors].sort(
    (a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0)
  )

  return (
    <section
      aria-label="AI Debate Arena"
      className="w-full rounded-3xl border-2 border-[#F3D6D9] bg-[#FFF8F3] p-4 shadow-sm sm:p-6"
    >
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3D6D9] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F45191] text-white shadow-sm">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#29232B]">
              AI Debate Arena
            </h2>
            <p className="text-xs font-medium text-[#716D71]">
              Multiple AI Agents. One Winner. The Best Answer!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetBattle}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D6D9] bg-white px-3.5 py-1.5 text-xs font-bold text-[#29232B] transition-colors hover:border-[#F45191] hover:bg-[#FFE2EA]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Debate
        </button>
      </div>

      {/* 2. Esports AI Battle Arena (driven by the single main chat composer) */}
      <div
        className={`mt-4 rounded-2xl border p-4 transition-all ${
          phase === 'battling' || phase === 'judging'
            ? 'border-[#F45191] bg-[#29232B] text-white shadow-md'
            : 'border-[#F3D6D9] bg-white text-[#29232B]'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
            <Zap
              className={`h-4 w-4 ${
                phase === 'battling' ? 'text-[#FFBF42] animate-pulse' : 'text-[#F45191]'
              }`}
            />
            <span>
              {phase === 'idle' && 'Arena Ready — Select Competitors & Start'}
              {phase === 'battling' && 'Live AI Battle in Progress'}
              {phase === 'judging' && 'Evaluating Responses & Scoring...'}
              {phase === 'finished' && 'Battle Complete — Winner Crowned'}
            </span>
          </div>
          {phase === 'battling' && (
            <span className="rounded-full bg-[#F45191] px-2.5 py-0.5 text-[10px] font-black uppercase text-white">
              VS MODE
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
          {activeCompetitors.map((agent, idx) => {
            const isThinking = phase === 'battling' && idx === activeIdx
            const isWinner = phase === 'finished' && agent.id === winnerId
            const isLoser = phase === 'finished' && agent.id !== winnerId

            return (
              <div
                key={agent.id}
                className={`relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all duration-300 ${
                  isWinner
                    ? 'border-[#FFBF42] bg-[#FFF8F3] text-[#29232B] ring-2 ring-[#FFBF42] -translate-y-1 shadow-md'
                    : isThinking
                      ? 'border-[#F45191] bg-[#29232B]/80 text-white scale-[1.02]'
                      : phase === 'battling' || phase === 'judging'
                        ? 'border-white/15 bg-white/5 text-white/90'
                        : isLoser
                          ? 'border-[#F3D6D9] bg-[#FFF8F3]/60 opacity-75'
                          : 'border-[#F3D6D9] bg-[#FFF8F3]'
                }`}
              >
                {isWinner && (
                  <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-[#FFBF42] px-2.5 py-0.5 text-[10px] font-black text-[#29232B]">
                    <Crown className="h-3 w-3" />
                    WINNER
                  </span>
                )}

                <div className="h-16 w-16 overflow-hidden rounded-2xl border border-[#F3D6D9] bg-[#FFF8F3]">
                  <img
                    src={agent.image}
                    alt={agent.name}
                    style={agent.imgFilter ? { filter: agent.imgFilter } : undefined}
                    className={`h-full w-full object-cover mix-blend-multiply ${
                      agent.imgFilter ? '-scale-x-100' : ''
                    }`}
                  />
                </div>

                <p className="mt-2 text-xs font-extrabold">{agent.name}</p>
                <p className="text-[10px] opacity-75">{agent.role}</p>

                {/* Live Status Pill */}
                <div className="mt-2 w-full">
                  {isThinking ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F45191] px-2 py-0.5 text-[10px] font-bold text-white">
                      <Sparkles className="h-2.5 w-2.5 animate-spin" />
                      Thinking...
                    </span>
                  ) : phase === 'finished' ? (
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isWinner
                          ? 'bg-[#35B879] text-white'
                          : 'bg-[#FFE2EA] text-[#29232B]'
                      }`}
                    >
                      Score: {scores[agent.id] ?? 85}/100
                    </span>
                  ) : (
                    <span className="inline-block rounded-full bg-[#FFE2EA] px-2 py-0.5 text-[10px] font-bold text-[#29232B]">
                      Ready
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Battle Statistics & Rankings */}
      {phase === 'finished' && winner && (
        <div className="mt-4 space-y-4">
          {/* Battle Statistics */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-[#F3D6D9] bg-white p-3">
              <p className="text-[10px] font-bold uppercase text-[#716D71]">
                Participating Agents
              </p>
              <p className="mt-0.5 text-base font-black text-[#29232B]">
                {activeCompetitors.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#F3D6D9] bg-white p-3">
              <p className="text-[10px] font-bold uppercase text-[#716D71]">
                Battle Duration
              </p>
              <p className="mt-0.5 text-base font-black text-[#29232B]">
                {(battleDurationMs / 1000).toFixed(1)}s
              </p>
            </div>
            <div className="rounded-xl border border-[#F3D6D9] bg-white p-3">
              <p className="text-[10px] font-bold uppercase text-[#716D71]">
                Winning Agent
              </p>
              <p className="mt-0.5 truncate text-base font-black text-[#F45191]">
                {winner.name}
              </p>
            </div>
            <div className="rounded-xl border border-[#F3D6D9] bg-white p-3">
              <p className="text-[10px] font-bold uppercase text-[#716D71]">
                Winning Score
              </p>
              <p className="mt-0.5 text-base font-black text-[#35B879]">
                {scores[winner.id]}/100
              </p>
            </div>
          </div>

          {/* 6. Expandable AI Response Comparison */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#716D71]">
              AI Response Comparison &amp; Rankings
            </h4>
            {rankedCompetitors.map((agent, rankIdx) => {
              const isOpen = expandedId === agent.id
              return (
                <div
                  key={agent.id}
                  className="rounded-2xl border border-[#F3D6D9] bg-white p-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isOpen ? null : agent.id)
                    }
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFE2EA] text-xs font-black text-[#29232B]">
                        #{rankIdx + 1}
                      </span>
                      <img
                        src={agent.image}
                        alt={agent.name}
                        className="h-8 w-8 rounded-lg object-cover mix-blend-multiply"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#29232B]">
                          {agent.name}
                        </p>
                        <p className="text-[11px] text-[#716D71]">
                          Strength: {agent.strength}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#FFF8F3] px-2.5 py-0.5 text-xs font-extrabold text-[#29232B]">
                        {scores[agent.id]}/100
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-[#716D71]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#716D71]" />
                      )}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="mt-2.5 border-t border-[#F3D6D9] pt-2.5 text-xs leading-relaxed text-[#29232B]">
                      {agent.argument(topic)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
