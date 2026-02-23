'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Waves, Send, ChevronLeft, Bot, Sparkles, Database, ShieldCheck, Zap, ThumbsUp, ThumbsDown } from 'lucide-react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
    apiClient,
    type ChatMessage,
    type ChatProvider,
    type ChatProviderMetric,
} from '@/lib/api-client'

// ── Design tokens ─────────────────────────────────────────────────────────────
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif"

const GLASS: React.CSSProperties = {
    background: 'rgba(255,255,255,0.58)',
    backdropFilter: 'blur(48px) saturate(200%)',
    WebkitBackdropFilter: 'blur(48px) saturate(200%)',
    border: '1.5px solid rgba(255,255,255,0.88)',
    borderRadius: 24,
    boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 10px 36px rgba(0,0,0,0.09)',
}

const GLASS_SUBTLE: React.CSSProperties = {
    background: 'rgba(255,255,255,0.45)',
    backdropFilter: 'blur(24px) saturate(160%)',
    WebkitBackdropFilter: 'blur(24px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 14,
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const PROVIDERS: Array<{ id: ChatProvider; label: string }> = [
    { id: 'auto', label: 'Auto' },
    { id: 'ollama', label: 'Ollama' },
    { id: 'openai', label: 'OpenAI' },
    { id: 'gemini', label: 'Gemini' },
]

const SUGGESTIONS = [
    'How many ARGO floats are in the Atlantic?',
    'What is the average ocean temperature?',
    'Show me BGC float data',
    'Explain ocean salinity',
]

function pct(v?: number) { return typeof v === 'number' ? `${(v * 100).toFixed(0)}%` : '—' }
function score(v?: number) { return typeof v === 'number' ? v.toFixed(2) : '—' }
function ms(v?: number) { return typeof v === 'number' ? `${Math.round(v)}ms` : '—' }

function providerAvail(health: Record<string, unknown> | null, key: string): boolean | null {
    if (!health) return null
    const raw = health[key]
    if (!raw || typeof raw !== 'object') return null
    const av = (raw as { available?: unknown }).available
    return typeof av === 'boolean' ? av : null
}

// ── Chip ─────────────────────────────────────────────────────────────────────
function Chip({ label, color = '#3a3a3c' }: { label: string; color?: string }) {
    return (
        <span style={{ ...GLASS_SUBTLE as object, padding: '3px 10px', fontSize: 11, fontWeight: 700, color, display: 'inline-block', borderRadius: 99, fontFamily: FONT }}>
            {label}
        </span>
    )
}

// ── Status dot ────────────────────────────────────────────────────────────────
function StatusDot({ status }: { status: 'checking' | 'online' | 'degraded' | 'offline' }) {
    const colors: Record<string, string> = { checking: '#ffcc00', online: '#34c759', degraded: '#ff9f0a', offline: '#ff3b30' }
    return <span style={{ width: 7, height: 7, borderRadius: '50%', background: colors[status] ?? '#ccc', display: 'inline-block', boxShadow: `0 0 8px ${colors[status] ?? '#ccc'}90` }} />
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function ChatPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [provider, setProvider] = useState<ChatProvider>('auto')
    const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'degraded' | 'offline'>('checking')
    const [backendHealth, setBackendHealth] = useState<Record<string, unknown> | null>(null)
    const bottomRef = useRef<HTMLDivElement>(null)

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

    useEffect(() => {
        let mounted = true
        async function load() {
            try {
                const [health, providers] = await Promise.all([
                    apiClient.healthCheck(),
                    apiClient.getChatProviders(),
                ])
                if (!mounted) return
                setBackendStatus(health.status === 'healthy' ? 'online' : 'degraded')
                setBackendHealth((providers.health ?? null) as Record<string, unknown> | null)
            } catch {
                if (mounted) { setBackendStatus('offline'); setBackendHealth(null) }
            }
        }
        void load()
        return () => { mounted = false }
    }, [])

    async function send(text?: string) {
        const msg = (text ?? input).trim()
        if (!msg || loading) return
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: msg }])
        setLoading(true)
        try {
            const res = await apiClient.sendChatMessage(msg, provider)
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: res.response || 'No response generated.',
                sql_query: res.sql_query,
                data: res.data,
                row_count: res.row_count,
                source: res.source,
                query_type: res.query_type,
                intent: res.intent,
                intent_confidence: res.intent_confidence,
                confidence: res.confidence,
                evidence_score: res.evidence_score,
                evidence_coverage_score: res.evidence_coverage_score,
                method: res.method,
                data_source: res.data_source,
                limitations: res.limitations,
                next_checks: res.next_checks,
                reliability_warnings: res.reliability_warnings,
                provider_metrics: res.provider_metrics,
                cached: res.cached,
                sources: res.sources,
            }])
        } catch (err) {
            const emsg = err instanceof Error ? err.message : 'Request failed.'
            setMessages(prev => [...prev, { role: 'assistant', content: `Backend error: ${emsg}` }])
        } finally { setLoading(false) }
    }

    async function sendFeedback(msg: ChatMessage, rating: 1 | -1) {
        try {
            await apiClient.sendChatFeedback({
                rating,
                source: msg.source,
                query_type: msg.query_type,
            })
        } catch { /* noop */ }
    }

    return (
        <div style={{ backgroundColor: '#f0f0f5', height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', fontFamily: FONT, overflow: 'hidden' }}>

            {/* ── Orbs ── */}
            <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', width: 550, height: 550, top: -180, left: -100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,180,255,0.68) 0%, transparent 70%)', filter: 'blur(75px)', animation: 'orb1 22s ease-in-out infinite' }} />
                <div style={{ position: 'absolute', width: 480, height: 480, top: -60, right: -80, borderRadius: '50%', background: 'radial-gradient(circle, rgba(160,160,255,0.60) 0%, transparent 70%)', filter: 'blur(70px)', animation: 'orb2 28s ease-in-out infinite' }} />
                <div style={{ position: 'absolute', width: 500, height: 500, bottom: -120, left: '35%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(100,225,250,0.55) 0%, transparent 70%)', filter: 'blur(72px)', animation: 'orb3 24s ease-in-out infinite' }} />
            </div>

            {/* ── Header ── */}
            <div style={{ ...GLASS, position: 'relative', zIndex: 30, borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexShrink: 0 }}>
                {/* Left */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, color: '#6e6e73', textDecoration: 'none' }}>
                        <ChevronLeft style={{ width: 15, height: 15 }} /> Home
                    </Link>
                    <div style={{ width: 1, height: 16, background: 'rgba(0,0,0,0.1)' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 12, background: '#0071e3', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,113,227,0.35)' }}>
                            <Bot style={{ width: 16, height: 16, color: '#fff' }} />
                        </div>
                        <div>
                            <p style={{ fontSize: 13, fontWeight: 800, color: '#000', letterSpacing: '-0.02em' }}>Ocean AI</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                <StatusDot status={backendStatus} />
                                <span style={{ fontSize: 10, color: '#6e6e73', fontWeight: 600, textTransform: 'capitalize' }}>{backendStatus}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Centre — provider chips */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Backend health badges */}
                    <div style={{ ...GLASS_SUBTLE, display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px' }}>
                        <Database style={{ width: 12, height: 12, color: '#0071e3' }} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#3a3a3c' }}>API: {backendStatus}</span>
                    </div>
                    {['ollama', 'openai', 'gemini'].map(key => {
                        const avail = providerAvail(backendHealth, key)
                        return (
                            <div key={key} style={{ ...GLASS_SUBTLE, display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px' }}>
                                <ShieldCheck style={{ width: 12, height: 12, color: avail === true ? '#34c759' : avail === false ? '#ff3b30' : '#6e6e73' }} />
                                <span style={{ fontSize: 11, fontWeight: 700, color: '#3a3a3c', textTransform: 'capitalize' }}>{key}: {avail === null ? '—' : avail ? 'ok' : 'off'}</span>
                            </div>
                        )
                    })}
                </div>

                {/* Right — provider selector */}
                <div style={{ display: 'flex', padding: 4, gap: 2, borderRadius: 16, background: 'rgba(0,0,0,0.06)' }}>
                    {PROVIDERS.map(p => (
                        <button key={p.id} onClick={() => setProvider(p.id)}
                            style={{
                                padding: '6px 14px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: FONT, transition: 'all 0.15s',
                                background: provider === p.id ? 'rgba(255,255,255,0.9)' : 'transparent',
                                color: provider === p.id ? '#000' : '#6e6e73',
                                boxShadow: provider === p.id ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                            }}>
                            {p.label}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Waves style={{ width: 16, height: 16, color: '#0071e3' }} />
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#000' }}>FloatChat</span>
                </div>
            </div>

            {/* ── Messages ── */}
            <div style={{ flex: 1, overflowY: 'auto', position: 'relative', zIndex: 10, padding: '20px 0' }}>
                <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

                    {/* Welcome state */}
                    {messages.length === 0 && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                            style={{ textAlign: 'center', padding: '50px 20px' }}>
                            <div style={{ width: 64, height: 64, borderRadius: 22, background: '#0071e3', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 8px 32px rgba(0,113,227,0.35)' }}>
                                <Sparkles style={{ width: 28, height: 28, color: '#fff' }} />
                            </div>
                            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.04em', color: '#000', marginBottom: 6 }}>Ask the Ocean AI</h2>
                            <p style={{ fontSize: 14, color: '#6e6e73', marginBottom: 8 }}>Backend-linked · returns confidence, sources, reliability</p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 28, fontSize: 11, color: '#6e6e73', fontWeight: 600 }}>
                                <span style={{ fontSize: 11 }}>API: </span>
                                <StatusDot status={backendStatus} />
                                <span style={{ textTransform: 'capitalize' }}>{backendStatus}</span>
                                <span>·</span>
                                <span>Provider: {provider}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, maxWidth: 560, margin: '0 auto' }}>
                                {SUGGESTIONS.map(s => (
                                    <button key={s} onClick={() => void send(s)}
                                        style={{ ...GLASS, border: '1.5px solid rgba(255,255,255,0.85)', padding: '14px 16px', borderRadius: 18, textAlign: 'left', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#3a3a3c', fontFamily: FONT, transition: 'transform 0.15s, box-shadow 0.15s', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)' }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}>
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Message list */}
                    <AnimatePresence initial={false}>
                        {messages.map((msg, i) => (
                            <motion.div key={i}
                                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.35, ease: 'easeOut' }}
                                style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 10 }}>

                                {msg.role === 'assistant' && (
                                    <div style={{ width: 32, height: 32, borderRadius: 12, background: '#0071e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 4, boxShadow: '0 4px 12px rgba(0,113,227,0.3)' }}>
                                        <Bot style={{ width: 15, height: 15, color: '#fff' }} />
                                    </div>
                                )}

                                <div style={{
                                    maxWidth: '78%',
                                    ...(msg.role === 'user'
                                        ? { background: '#1d1d1f', color: '#fff', padding: '14px 18px', borderRadius: '20px 20px 6px 20px', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }
                                        : { ...GLASS, padding: '16px 20px', borderRadius: '6px 20px 20px 20px' }
                                    )
                                }}>
                                    {/* Content */}
                                    {msg.role === 'assistant' ? (
                                        <div style={{ fontSize: 14, lineHeight: 1.65, color: '#1d1d1f' }}>
                                            <div className="prose prose-sm max-w-none">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{String(msg.content)}</ReactMarkdown>
                                            </div>
                                        </div>
                                    ) : (
                                        <p style={{ fontSize: 14, lineHeight: 1.65, color: '#fff', margin: 0, fontWeight: 500 }}>{msg.content}</p>
                                    )}

                                    {/* ── Backend metadata (assistant only) ── */}
                                    {msg.role === 'assistant' && (
                                        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.07)' }}>
                                            {/* Chips row */}
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                                                {msg.source && <Chip label={`source: ${msg.source}`} color="#0071e3" />}
                                                {msg.query_type && <Chip label={`type: ${msg.query_type}`} />}
                                                {msg.intent && <Chip label={`intent: ${msg.intent}`} />}
                                                {msg.row_count != null && <Chip label={`rows: ${msg.row_count}`} />}
                                                {msg.cached != null && <Chip label={msg.cached ? '⚡ cached' : 'live'} color={msg.cached ? '#5e5ce6' : '#34c759'} />}
                                                {msg.confidence != null && <Chip label={`confidence: ${pct(msg.confidence)}`} color="#ff9f0a" />}
                                                {msg.evidence_score != null && <Chip label={`evidence: ${score(msg.evidence_score)}`} />}
                                                {msg.evidence_coverage_score != null && <Chip label={`coverage: ${score(msg.evidence_coverage_score)}`} />}
                                            </div>

                                            {/* Provider metrics */}
                                            {msg.provider_metrics && msg.provider_metrics.length > 0 && (
                                                <div style={{ ...GLASS_SUBTLE, padding: '10px 14px', marginBottom: 10 }}>
                                                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6e6e73', marginBottom: 8 }}>Provider Metrics</p>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                                        {msg.provider_metrics.map((m: ChatProviderMetric, idx: number) => (
                                                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 99, background: m.success ? 'rgba(52,199,89,0.12)' : 'rgba(255,59,48,0.1)', border: `1px solid ${m.success ? 'rgba(52,199,89,0.3)' : 'rgba(255,59,48,0.3)'}` }}>
                                                                <Zap style={{ width: 10, height: 10, color: m.success ? '#34c759' : '#ff3b30' }} />
                                                                <span style={{ fontSize: 11, fontWeight: 700, color: '#1d1d1f' }}>{m.provider}</span>
                                                                <span style={{ fontSize: 11, color: '#6e6e73' }}>{ms(m.latency_ms)}</span>
                                                                <span style={{ fontSize: 11, fontWeight: 600, color: m.success ? '#34c759' : '#ff3b30' }}>{m.success ? '✓' : '✗'}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Sources */}
                                            {msg.sources && msg.sources.length > 0 && (
                                                <div style={{ ...GLASS_SUBTLE, padding: '10px 14px', marginBottom: 10 }}>
                                                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6e6e73', marginBottom: 6 }}>Sources</p>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                        {msg.sources.slice(0, 4).map((src, idx) => (
                                                            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                                                <a href={src.source} target="_blank" rel="noreferrer" style={{ fontSize: 12, fontWeight: 700, color: '#0071e3', textDecoration: 'none' }}>{src.title}</a>
                                                                <p style={{ fontSize: 12, color: '#6e6e73', margin: 0 }}>{src.snippet}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Reliability collapsible */}
                                            {(msg.method || (msg.reliability_warnings?.length ?? 0) > 0 || (msg.next_checks?.length ?? 0) > 0) && (
                                                <details style={{ ...GLASS_SUBTLE as object, padding: '10px 14px', marginBottom: 10 }}>
                                                    <summary style={{ cursor: 'pointer', fontSize: 11, fontWeight: 700, color: '#6e6e73', letterSpacing: '0.05em', listStyle: 'none' }}>⚠ Reliability Details</summary>
                                                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                        {msg.method && <p style={{ fontSize: 12, color: '#3a3a3c', margin: 0 }}><strong>Method:</strong> {msg.method}</p>}
                                                        {(msg.data_source?.length ?? 0) > 0 && <p style={{ fontSize: 12, color: '#3a3a3c', margin: 0 }}><strong>Data source:</strong> {msg.data_source!.join(', ')}</p>}
                                                        {(msg.limitations?.length ?? 0) > 0 && <p style={{ fontSize: 12, color: '#ff9f0a', margin: 0 }}><strong>Limitations:</strong> {msg.limitations!.join(' · ')}</p>}
                                                        {(msg.reliability_warnings?.length ?? 0) > 0 && <p style={{ fontSize: 12, color: '#ff3b30', margin: 0 }}><strong>Warnings:</strong> {msg.reliability_warnings!.join(' · ')}</p>}
                                                        {(msg.next_checks?.length ?? 0) > 0 && <p style={{ fontSize: 12, color: '#5e5ce6', margin: 0 }}><strong>Next checks:</strong> {msg.next_checks!.join(' · ')}</p>}
                                                    </div>
                                                </details>
                                            )}

                                            {/* Feedback thumbs */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                                <span style={{ fontSize: 11, color: '#6e6e73', fontWeight: 600 }}>Helpful?</span>
                                                {([1, -1] as const).map(r => (
                                                    <button key={r} onClick={() => void sendFeedback(msg, r)}
                                                        style={{ width: 26, height: 26, borderRadius: 8, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.05)', transition: 'background 0.15s' }}
                                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.1)')}
                                                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.05)')}>
                                                        {r === 1 ? <ThumbsUp style={{ width: 12, height: 12, color: '#34c759' }} /> : <ThumbsDown style={{ width: 12, height: 12, color: '#ff3b30' }} />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Loading */}
                    {loading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 12, background: '#0071e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,113,227,0.3)' }}>
                                <Bot style={{ width: 15, height: 15, color: '#fff' }} />
                            </div>
                            <div style={{ ...GLASS, padding: '14px 18px', borderRadius: '6px 20px 20px 20px', display: 'flex', gap: 6, alignItems: 'center' }}>
                                {[0, 1, 2].map(i => (
                                    <motion.span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#0071e3', display: 'block' }}
                                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                                        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }} />
                                ))}
                                <span style={{ fontSize: 12, color: '#6e6e73', marginLeft: 4, fontWeight: 600 }}>Thinking with {provider}…</span>
                            </div>
                        </motion.div>
                    )}
                    <div ref={bottomRef} />
                </div>
            </div>

            {/* ── Input bar ── */}
            <div style={{ position: 'relative', zIndex: 20, padding: '10px 20px 18px', flexShrink: 0 }}>
                <div style={{ maxWidth: 820, margin: '0 auto' }}>
                    <div style={{ ...GLASS, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 8px 8px 18px', borderRadius: 99, boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 8px 32px rgba(0,0,0,0.12)' }}>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }}
                            placeholder="Ask about ARGO floats, ocean data, temperature…"
                            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#1d1d1f', fontFamily: FONT }}
                        />
                        <button onClick={() => void send()} disabled={!input.trim() || loading}
                            style={{ width: 42, height: 42, borderRadius: 99, background: (input.trim() && !loading) ? '#000' : 'rgba(0,0,0,0.1)', border: 'none', cursor: (input.trim() && !loading) ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}>
                            <Send style={{ width: 15, height: 15, color: (input.trim() && !loading) ? '#fff' : '#aaa' }} />
                        </button>
                    </div>
                    <p style={{ fontSize: 11, color: '#a0a0a5', textAlign: 'center', marginTop: 6, fontWeight: 500 }}>
                        API: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'} · Provider: {provider}
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes orb1 { 0%,100% { transform: translate(0,0) scale(1); } 33% { transform: translate(80px,-100px) scale(1.1); } 66% { transform: translate(-60px,60px) scale(0.92); } }
                @keyframes orb2 { 0%,100% { transform: translate(0,0) scale(1); } 30% { transform: translate(-100px,80px) scale(1.12); } 70% { transform: translate(70px,-50px) scale(0.9); } }
                @keyframes orb3 { 0%,100% { transform: translate(0,0) scale(1); } 40% { transform: translate(50px,90px) scale(1.08); } 80% { transform: translate(-80px,-60px) scale(0.95); } }
                input::placeholder { color: #b0b0b5; }
                details summary::-webkit-details-marker { display: none; }
            `}</style>
        </div>
    )
}
