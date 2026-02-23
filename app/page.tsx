'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Waves, ArrowRight, BarChart2, Map, MessageSquare, Wrench, Zap, Globe, Star, History } from 'lucide-react'
import Link from 'next/link'
import { apiClient, type ArgoSummaryStats } from '@/lib/api-client'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fadeUp: any = {
    hidden: { opacity: 0, y: 32 },
    visible: (i: number = 0) => ({
        opacity: 1, y: 0,
        transition: { duration: 0.65, delay: i * 0.08, ease: 'easeOut' }
    })
}

const FEATURES = [
    { icon: MessageSquare, label: 'AI Chat', title: 'Natural language ocean intelligence.', desc: 'Ask anything about ARGO data in plain English. AI retrieves and explains ocean measurements instantly.', href: '/chat', color: '#0071e3' },
    { icon: Map, label: 'Explorer', title: 'Explore every float on the planet.', desc: 'Interactive global map with real-time ARGO float positions, temperature, and salinity readings.', href: '/explorer', color: '#34c759' },
    { icon: BarChart2, label: 'Charts', title: 'Data that tells a beautiful story.', desc: 'Beautiful charts for temperature, salinity, and ocean layer analysis — built for researchers.', href: '/visualizations', color: '#ff9f0a' },
    { icon: Wrench, label: 'Tools', title: 'Professional oceanographic tools.', desc: 'Density calculators, glossary, timeline, and comparison utilities purpose-built for ocean science.', href: '/tools', color: '#5e5ce6' },
    { icon: History, label: 'Study', title: 'Versioned research workspaces.', desc: 'Create workspace versions, inspect snapshots, run restore dry-runs, and export reproducibility packages.', href: '/study', color: '#0ea5e9' },
]

// ── Shared liquid glass style ─────────────────────────────────────────────────
const glassCard: React.CSSProperties = {
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(48px) saturate(200%)',
    WebkitBackdropFilter: 'blur(48px) saturate(200%)',
    border: '1.5px solid rgba(255,255,255,0.85)',
    borderRadius: 28,
    boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 12px 40px rgba(0,0,0,0.09), 0 3px 12px rgba(0,0,0,0.06)',
}

export default function Home() {
    const [stats, setStats] = useState<ArgoSummaryStats | null>(null)

    useEffect(() => {
        apiClient.getArgoSummaryStats().then(setStats).catch(() => { })
    }, [])

    return (
        <div style={{ backgroundColor: '#f0f0f5', minHeight: '100vh', overflowX: 'hidden', position: 'relative', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>

            {/* ── Orb blobs (visible colour) ── */}
            <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
                {/* big left blue */}
                <div style={{ position: 'absolute', width: 700, height: 700, top: -200, left: -180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,180,255,0.75) 0%, rgba(59,130,246,0.4) 50%, transparent 70%)', filter: 'blur(80px)', animation: 'orb-drift-1 22s ease-in-out infinite' }} />
                {/* top-right indigo */}
                <div style={{ position: 'absolute', width: 580, height: 580, top: -80, right: -120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(160,160,255,0.65) 0%, rgba(99,102,241,0.35) 50%, transparent 70%)', filter: 'blur(70px)', animation: 'orb-drift-2 28s ease-in-out infinite' }} />
                {/* bottom-center cyan */}
                <div style={{ position: 'absolute', width: 600, height: 600, bottom: -150, left: '30%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(100,230,250,0.60) 0%, rgba(6,182,212,0.30) 50%, transparent 70%)', filter: 'blur(75px)', animation: 'orb-drift-3 24s ease-in-out infinite' }} />
            </div>

            {/* ── Floating Glass Nav Pill ── */}
            <div style={{ position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 50, width: '90%', maxWidth: 900 }}>
                <div style={{
                    ...glassCard,
                    borderRadius: 99, /* full pill */
                    padding: '10px 20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.07)',
                }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <Waves style={{ width: 17, height: 17, color: '#0071e3' }} />
                        <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: '-0.03em', color: '#1d1d1f' }}>FloatChat</span>
                    </div>

                    {/* Links */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                        {[{ label: 'Chat', href: '/chat' }, { label: 'Explorer', href: '/explorer' }, { label: 'Visualizations', href: '/visualizations' }, { label: 'Tools', href: '/tools' }, { label: 'Study', href: '/study' }].map(item => (
                            <Link key={item.label} href={item.href} style={{ fontSize: 13, fontWeight: 600, color: '#3a3a3c', textDecoration: 'none' }}>
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    {/* CTA */}
                    <Link href="/dashboard" style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '8px 20px', borderRadius: 99,
                        background: '#1d1d1f', color: '#fff',
                        fontSize: 13, fontWeight: 700, textDecoration: 'none',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.22)',
                        letterSpacing: '-0.01em',
                    }}>
                        Open App <ArrowRight style={{ width: 13, height: 13 }} />
                    </Link>
                </div>
            </div>

            {/* ── Hero ── */}
            <section style={{ position: 'relative', zIndex: 10, paddingTop: 130, paddingBottom: 60, textAlign: 'center', maxWidth: 820, margin: '0 auto', padding: '130px 24px 60px' }}>

                {/* Live badge */}
                <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 16px', borderRadius: 99, marginBottom: 28, ...glassCard, boxShadow: '0 4px 20px rgba(0,0,0,0.09)' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34c759', display: 'inline-block', boxShadow: '0 0 10px rgba(52,199,89,0.7)' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#3a3a3c' }}>
                        {stats?.active_floats?.toLocaleString() ?? '3,942'} ARGO floats live worldwide
                    </span>
                </motion.div>

                {/* Hero heading */}
                <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
                    style={{ fontSize: 'clamp(2.8rem, 8vw, 6rem)', fontWeight: 900, letterSpacing: '-0.055em', lineHeight: 1.0, marginBottom: 24, color: '#000000' }}>
                    Ocean data,{' '}
                    <span style={{ color: '#0071e3' }}>reimagined.</span>
                </motion.h1>

                <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
                    style={{ fontSize: '1.05rem', lineHeight: 1.7, color: '#6e6e73', maxWidth: 500, margin: '0 auto 36px', fontWeight: 500 }}>
                    The most advanced AI-powered ocean intelligence platform.
                    ARGO float data — as accessible as a Google search.
                </motion.p>

                <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <Link href="/chat" style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 99,
                        background: '#000', color: '#fff', fontSize: 15, fontWeight: 700, textDecoration: 'none',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.22)', letterSpacing: '-0.01em',
                    }}>Ask AI Now <ArrowRight style={{ width: 15, height: 15 }} /></Link>
                    <Link href="/explorer" style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 99,
                        ...glassCard, color: '#1d1d1f', fontSize: 15, fontWeight: 700, textDecoration: 'none', letterSpacing: '-0.01em',
                    }}>Explore Map <Globe style={{ width: 15, height: 15 }} /></Link>
                </motion.div>

                {/* Stats */}
                <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
                    style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginTop: 56 }}>
                    {[
                        { label: 'Active Floats', value: stats?.active_floats?.toLocaleString() ?? '3,942' },
                        { label: 'Ocean Profiles', value: (stats?.total_profiles ?? 142000).toLocaleString() },
                        { label: 'Ocean Basins', value: '7' },
                    ].map(stat => (
                        <div key={stat.label} style={{ ...glassCard, padding: '20px 32px', textAlign: 'center', minWidth: 160 }}>
                            <div style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.04em', color: '#000' }}>{stat.value}</div>
                            <div style={{ fontSize: 12, color: '#6e6e73', marginTop: 4, fontWeight: 600 }}>{stat.label}</div>
                        </div>
                    ))}
                </motion.div>
            </section>

            {/* ── Feature Cards ── */}
            <section style={{ position: 'relative', zIndex: 10, padding: '0 24px 60px', maxWidth: 1060, margin: '0 auto' }}>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0}
                    style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 800, letterSpacing: '-0.04em', color: '#000', marginBottom: 24, textAlign: 'center' }}>
                    Everything you need.<br />
                    <span style={{ color: '#6e6e73', fontWeight: 400 }}>Nothing you don&apos;t.</span>
                </motion.h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
                    {FEATURES.map((f, i) => (
                        <motion.div key={f.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}>
                            <Link href={f.href} style={{ textDecoration: 'none' }}>
                                <div style={{
                                    ...glassCard,
                                    padding: '28px 24px 24px',
                                    minHeight: 260,
                                    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 0 rgba(255,255,255,0.9) inset, 0 20px 60px rgba(0,0,0,0.12)'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = glassCard.boxShadow as string; }}
                                >
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                                            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6e6e73' }}>{f.label}</span>
                                            <div style={{ width: 38, height: 38, borderRadius: 14, background: `${f.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${f.color}30` }}>
                                                <f.icon style={{ width: 16, height: 16, color: f.color }} />
                                            </div>
                                        </div>
                                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.25, color: '#000', marginBottom: 10 }}>{f.title}</h3>
                                        <p style={{ fontSize: 13, lineHeight: 1.65, color: '#6e6e73' }}>{f.desc}</p>
                                    </div>
                                    <div style={{ marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: f.color }}>
                                        Open {f.label} <ArrowRight style={{ width: 13, height: 13 }} />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── Tech banner ── */}
            <section style={{ position: 'relative', zIndex: 10, padding: '0 24px 80px', maxWidth: 1060, margin: '0 auto' }}>
                <div style={{ ...glassCard, padding: '48px 40px', textAlign: 'center', background: 'rgba(255,255,255,0.45)' }}>
                    <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0}
                        style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.04em', color: '#000', marginBottom: 28 }}>
                        The most advanced ocean AI stack ever assembled.
                    </motion.h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
                        {[
                            { icon: Zap, label: 'Ollama LLM' },
                            { icon: Star, label: 'Gemini Pro' },
                            { icon: Globe, label: 'ARGO API' },
                            { icon: BarChart2, label: 'ChromaDB' },
                            { icon: Map, label: 'BGC Floats' },
                        ].map((tech, i) => (
                            <motion.div key={tech.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 99,
                                    background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                                    border: '1px solid rgba(255,255,255,0.9)',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                                    fontSize: 13, fontWeight: 700, color: '#1d1d1f'
                                }}>
                                <tech.icon style={{ width: 14, height: 14, color: '#0071e3' }} />
                                {tech.label}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section style={{ position: 'relative', zIndex: 10, padding: '0 24px 100px', textAlign: 'center' }}>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0}
                    style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 900, letterSpacing: '-0.05em', color: '#000', marginBottom: 20 }}>
                    The ocean has answers.<br />FloatChat has the key.
                </motion.h2>
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
                    <Link href="/dashboard" style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '16px 36px', borderRadius: 99,
                        background: '#000', color: '#fff', fontSize: 16, fontWeight: 800, textDecoration: 'none',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.22)', letterSpacing: '-0.02em',
                    }}>
                        Get Started Free <ArrowRight style={{ width: 17, height: 17 }} />
                    </Link>
                </motion.div>
            </section>

            {/* Footer */}
            <footer style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '24px', borderTop: '1px solid rgba(0,0,0,0.07)' }}>
                <p style={{ fontSize: 12, color: '#6e6e73', fontWeight: 500 }}>© 2025 FloatChat — AI Ocean Intelligence Platform</p>
            </footer>

            {/* Keyframes */}
            <style>{`
                @keyframes orb-drift-1 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    33% { transform: translate(80px, -100px) scale(1.1); }
                    66% { transform: translate(-60px, 60px) scale(0.92); }
                }
                @keyframes orb-drift-2 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    30% { transform: translate(-100px, 80px) scale(1.12); }
                    70% { transform: translate(70px, -50px) scale(0.9); }
                }
                @keyframes orb-drift-3 {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    40% { transform: translate(50px, 90px) scale(1.08); }
                    80% { transform: translate(-80px, -60px) scale(0.95); }
                }
            `}</style>
        </div>
    )
}
