'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Activity, Bot, Database, Gauge, HardDriveDownload, History, Home, Layers, MessageSquare, Waves } from 'lucide-react'
import { apiClient, type AdminMetricsSummaryResponse, type AdminSloResponse, type ArgoSummaryStats } from '@/lib/api-client'

function providerStatusLabel(health: Record<string, unknown> | null, key: string): string {
    if (!health) return 'unknown'
    const value = health[key]
    if (!value || typeof value !== 'object') return 'unknown'
    const typed = value as { available?: unknown; status?: unknown }
    const status = typeof typed.status === 'string' ? typed.status : 'unknown'
    const available = typeof typed.available === 'boolean' ? typed.available : null
    if (available === null) return status
    return `${available ? 'online' : 'offline'} (${status})`
}

function safePercent(value?: number | null): string {
    if (typeof value !== 'number' || Number.isNaN(value)) return 'n/a'
    return `${value.toFixed(2)}%`
}

function safeMs(value?: number | null): string {
    if (typeof value !== 'number' || Number.isNaN(value)) return 'n/a'
    return `${value.toFixed(2)} ms`
}

export default function DashboardPage() {
    const [stats, setStats] = useState<ArgoSummaryStats | null>(null)
    const [providers, setProviders] = useState<Record<string, unknown> | null>(null)
    const [adminMetrics, setAdminMetrics] = useState<AdminMetricsSummaryResponse | null>(null)
    const [slo, setSlo] = useState<AdminSloResponse | null>(null)
    const [adminError, setAdminError] = useState<string | null>(null)

    useEffect(() => {
        apiClient.getArgoSummaryStats().then(setStats).catch(() => setStats(null))
        apiClient.getChatProviders().then((response) => {
            setProviders((response.health ?? null) as Record<string, unknown> | null)
        }).catch(() => setProviders(null))
        apiClient.getAdminMetricsSummary({ windowMinutes: 180, includeRecentEvents: 10 }).then((response) => {
            setAdminMetrics(response)
            setAdminError(null)
        }).catch((error) => {
            setAdminMetrics(null)
            setAdminError(error instanceof Error ? error.message : 'Unavailable')
        })
        apiClient.getAdminSloStatus({ windowMinutes: 180 }).then((response) => {
            setSlo(response)
        }).catch(() => setSlo(null))
    }, [])

    const cards = useMemo(() => ([
        {
            title: 'Total floats',
            value: stats?.total_floats?.toLocaleString() ?? 'n/a',
            subtitle: 'ARGO fleet indexed',
            icon: Layers,
        },
        {
            title: 'Active floats',
            value: stats?.active_floats?.toLocaleString() ?? 'n/a',
            subtitle: 'Live status',
            icon: Activity,
        },
        {
            title: 'Total profiles',
            value: stats?.total_profiles?.toLocaleString() ?? 'n/a',
            subtitle: `Chat p95 ${safeMs(adminMetrics?.chat.latency_ms.p95)}`,
            icon: Database,
        },
        {
            title: 'Total measurements',
            value: stats?.total_measurements?.toLocaleString() ?? 'n/a',
            subtitle: `Success ${safePercent(adminMetrics?.chat.success_rate)}`,
            icon: Gauge,
        },
    ]), [adminMetrics?.chat.latency_ms.p95, adminMetrics?.chat.success_rate, stats?.active_floats, stats?.total_floats, stats?.total_measurements, stats?.total_profiles])

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_5%_5%,#bfdbfe_0%,#e2e8f0_35%,#f8fafc_75%)] text-slate-900">
            <header className="border-b border-slate-200 bg-white/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900">
                            <Home className="h-4 w-4" />
                            Home
                        </Link>
                        <div className="h-5 w-px bg-slate-300" />
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
                                <Waves className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-sm font-black tracking-tight">FloatChat Dashboard</p>
                                <p className="text-xs text-slate-500">Backend-connected project status</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href="/chat" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                            <Bot className="h-3.5 w-3.5" />
                            Chat
                        </Link>
                        <Link href="/tools" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                            <HardDriveDownload className="h-3.5 w-3.5" />
                            Tools
                        </Link>
                        <Link href="/study" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                            <History className="h-3.5 w-3.5" />
                            Study
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
                <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <article key={card.title} className="rounded-2xl border border-white/80 bg-white/80 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                            <div className="mb-3 inline-flex rounded-xl bg-sky-100 p-2 text-sky-700">
                                <card.icon className="h-4 w-4" />
                            </div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.title}</p>
                            <p className="mt-1 text-2xl font-black tracking-tight">{card.value}</p>
                            <p className="mt-2 text-xs text-slate-500">{card.subtitle}</p>
                        </article>
                    ))}
                </section>

                <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
                    <article className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-600">Backend runtime</h2>
                        {adminError && (
                            <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                Admin metrics unavailable: {adminError}. Set `NEXT_PUBLIC_ADMIN_API_KEY` to unlock protected metrics.
                            </p>
                        )}
                        <div className="grid gap-2 sm:grid-cols-2">
                            <RuntimeRow label="Chat requests (window)" value={adminMetrics?.chat.total_requests?.toLocaleString() ?? 'n/a'} />
                            <RuntimeRow label="Success rate" value={safePercent(adminMetrics?.chat.success_rate)} />
                            <RuntimeRow label="Cache hit rate" value={safePercent(adminMetrics?.chat.cache_hit_rate)} />
                            <RuntimeRow label="Latency p50" value={safeMs(adminMetrics?.chat.latency_ms.p50)} />
                            <RuntimeRow label="Latency p95" value={safeMs(adminMetrics?.chat.latency_ms.p95)} />
                            <RuntimeRow label="Latency avg" value={safeMs(adminMetrics?.chat.latency_ms.avg)} />
                            <RuntimeRow label="DB probe latency" value={safeMs(adminMetrics?.database.probe_latency_ms)} />
                            <RuntimeRow label="Ingestion jobs" value={String(adminMetrics?.ingestion.total_jobs ?? 'n/a')} />
                            <RuntimeRow label="Ingestion available" value={String(adminMetrics?.ingestion.available ?? false)} />
                            <RuntimeRow label="Service uptime" value={typeof adminMetrics?.service?.uptime_seconds === 'number' ? `${adminMetrics.service.uptime_seconds}s` : 'n/a'} />
                        </div>
                    </article>

                    <article className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                        <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-600">Provider health</h2>
                        <div className="space-y-2">
                            <ProviderRow label="Ollama" value={providerStatusLabel(providers, 'ollama')} />
                            <ProviderRow label="OpenAI" value={providerStatusLabel(providers, 'openai')} />
                            <ProviderRow label="Gemini" value={providerStatusLabel(providers, 'gemini')} />
                            <ProviderRow label="RAG" value={providerStatusLabel(providers, 'rag')} />
                        </div>
                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-semibold text-slate-600">What is linked now</p>
                            <ul className="mt-2 space-y-1 text-xs text-slate-600">
                                <li>Chat provider routing and health checks</li>
                                <li>Admin metrics summary (latency/cache/success)</li>
                                <li>Ingestion status counters</li>
                                <li>ARGO dataset summary stats</li>
                            </ul>
                        </div>
                    </article>
                </section>

                <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                    <h2 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-600">Recent backend events</h2>
                    <p className="mb-3 text-xs text-slate-500">This reflects the latest calls captured by backend in-memory metrics.</p>
                    <div className="space-y-2">
                        {(adminMetrics?.chat.recent_events ?? []).slice(0, 8).map((event, idx) => (
                            <div key={`${event.timestamp}-${idx}`} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:grid-cols-6">
                                <span>{new Date(event.timestamp).toLocaleString()}</span>
                                <span>{event.requested_provider}</span>
                                <span>{event.source}</span>
                                <span>{event.intent}</span>
                                <span>{event.latency_ms} ms</span>
                                <span>{event.success ? 'success' : 'failed'}</span>
                            </div>
                        ))}
                        {(adminMetrics?.chat.recent_events ?? []).length === 0 && (
                            <p className="text-xs text-slate-500">No recent events available yet.</p>
                        )}
                    </div>
                </section>

                <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                    <h2 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-600">SLO status</h2>
                    <p className="mb-3 text-xs text-slate-500">Backend SLO checks from `/api/admin/metrics/slo`.</p>
                    <div className="space-y-2">
                        <div className={`rounded-xl border px-3 py-2 text-xs font-semibold ${slo?.overall_ok ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
                            overall_ok: {String(Boolean(slo?.overall_ok))}
                        </div>
                        {(slo?.checks ?? []).map((check) => (
                            <div key={check.name} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                                <p className="font-semibold text-slate-800">{check.name}</p>
                                <p>target: {check.target}</p>
                                <p>ok: {String(check.ok)}</p>
                            </div>
                        ))}
                        {(slo?.checks ?? []).length === 0 && <p className="text-xs text-slate-500">SLO checks unavailable.</p>}
                    </div>
                </section>

                <section className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-slate-300/30 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-sm font-black uppercase tracking-wide text-slate-600">Next frontend connection target</h2>
                            <p className="mt-1 text-xs text-slate-500">Study workspace versions and repro package endpoints are available in backend and now exposed in `api-client`.</p>
                        </div>
                        <Link href="/chat" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
                            <MessageSquare className="h-3.5 w-3.5" />
                            Use chat
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    )
}

function RuntimeRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-0.5 text-sm font-bold text-slate-800">{value}</p>
        </div>
    )
}

function ProviderRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="font-semibold text-slate-700">{label}</span>
            <span className="text-slate-600">{value}</span>
        </div>
    )
}
