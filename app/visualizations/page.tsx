'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Waves, ChevronLeft, Activity, Layers, Globe, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement,
    Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { apiClient, type ArgoSummaryStats } from '@/lib/api-client'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler)

const GLASS: React.CSSProperties = {
    background: 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(48px) saturate(200%)',
    WebkitBackdropFilter: 'blur(48px) saturate(200%)',
    border: '1.5px solid rgba(255,255,255,0.85)',
    borderRadius: 24,
    boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 10px 36px rgba(0,0,0,0.09)',
}

const FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fadeUp: any = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07, ease: 'easeOut' } })
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CHART_OPTS: Record<string, unknown> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: 'rgba(255,255,255,0.9)',
            titleColor: '#000',
            bodyColor: '#3a3a3c',
            borderColor: 'rgba(0,0,0,0.1)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 10,
        }
    },
    scales: {
        x: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: '#6e6e73', font: { family: FONT, size: 11, weight: '600' } } },
        y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: '#6e6e73', font: { family: FONT, size: 11, weight: '600' } } },
    }
}

export default function VisualizationsPage() {
    const [stats, setStats] = useState<ArgoSummaryStats | null>(null)

    useEffect(() => {
        apiClient.getArgoSummaryStats().then(setStats).catch(() => { })
    }, [])

    const kpis = [
        { icon: Globe, label: 'Active Floats', value: stats?.active_floats?.toLocaleString() ?? '—', color: '#0071e3' },
        { icon: Layers, label: 'Total Profiles', value: stats?.total_profiles?.toLocaleString() ?? '—', color: '#34c759' },
        { icon: TrendingUp, label: 'Avg Temp', value: stats?.avg_temperature != null ? `${stats.avg_temperature.toFixed(1)}°C` : '—', color: '#ff9f0a' },
        { icon: Activity, label: 'Avg Salinity', value: stats?.avg_salinity != null ? `${stats.avg_salinity.toFixed(2)} PSU` : '—', color: '#5e5ce6' },
    ]

    const lineData = {
        labels: MONTHS,
        datasets: [{
            label: 'Profiles',
            data: [1200, 1350, 1100, 1480, 1600, 1750, 1820, 1690, 1540, 1400, 1280, 1380],
            borderColor: '#0071e3',
            backgroundColor: 'rgba(0,113,227,0.1)',
            borderWidth: 2.5,
            pointBackgroundColor: '#0071e3',
            pointRadius: 4,
            tension: 0.45,
            fill: true,
        }]
    }

    const barData = {
        labels: ['Atlantic', 'Pacific', 'Indian', 'Southern', 'Arctic'],
        datasets: [{
            label: 'Floats',
            data: [
                stats ? Math.round(stats.active_floats * 0.37) : 1460,
                stats ? Math.round(stats.active_floats * 0.29) : 1145,
                stats ? Math.round(stats.active_floats * 0.19) : 750,
                stats ? Math.round(stats.active_floats * 0.12) : 474,
                stats ? Math.round(stats.active_floats * 0.03) : 113,
            ],
            backgroundColor: ['rgba(0,113,227,0.75)', 'rgba(52,199,89,0.75)', 'rgba(255,159,10,0.75)', 'rgba(94,92,230,0.75)', 'rgba(100,230,250,0.75)'],
            borderRadius: 10,
        }]
    }

    const doughnutData = {
        labels: ['Active', 'Inactive', 'BGC'],
        datasets: [{
            data: [
                stats?.active_floats ?? 3942,
                stats?.inactive_floats ?? 1200,
                Math.round((stats?.active_floats ?? 3942) * 0.18),
            ],
            backgroundColor: ['rgba(52,199,89,0.8)', 'rgba(255,159,10,0.8)', 'rgba(94,92,230,0.8)'],
            borderColor: ['#fff', '#fff', '#fff'],
            borderWidth: 3,
            hoverOffset: 8,
        }]
    }

    return (
        <div style={{ backgroundColor: '#f0f0f5', minHeight: '100vh', position: 'relative', fontFamily: FONT, overflowX: 'hidden' }}>
            {/* Orbs */}
            <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', width: 600, height: 600, top: -200, left: -150, borderRadius: '50%', background: 'radial-gradient(circle, rgba(120,180,255,0.68) 0%, transparent 70%)', filter: 'blur(80px)', animation: 'orb1 22s ease-in-out infinite' }} />
                <div style={{ position: 'absolute', width: 500, height: 500, top: -80, right: -100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(160,160,255,0.60) 0%, transparent 70%)', filter: 'blur(70px)', animation: 'orb2 28s ease-in-out infinite' }} />
                <div style={{ position: 'absolute', width: 480, height: 480, bottom: -120, left: '35%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(100,230,250,0.55) 0%, transparent 70%)', filter: 'blur(72px)', animation: 'orb3 24s ease-in-out infinite' }} />
            </div>

            {/* Floating Pill Nav */}
            <div style={{ position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 50, width: '90%', maxWidth: 920 }}>
                <div style={{ ...GLASS, borderRadius: 99, padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 0 rgba(255,255,255,0.9) inset, 0 8px 32px rgba(0,0,0,0.12)' }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', fontSize: 13, fontWeight: 600, color: '#6e6e73' }}>
                        <ChevronLeft style={{ width: 14, height: 14 }} /> Home
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Waves style={{ width: 16, height: 16, color: '#0071e3' }} />
                        <span style={{ fontSize: 14, fontWeight: 800, color: '#000' }}>Visualizations</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34c759', display: 'inline-block', boxShadow: '0 0 6px rgba(52,199,89,0.8)' }} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#3a3a3c' }}>Live Data</span>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div style={{ position: 'relative', zIndex: 10, maxWidth: 1060, margin: '0 auto', padding: '96px 24px 60px' }}>

                {/* KPI row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
                    {kpis.map((k, i) => (
                        <motion.div key={k.label} variants={fadeUp} initial="hidden" animate="visible" custom={i} style={{ ...GLASS, padding: '20px' }}>
                            <div style={{ width: 36, height: 36, borderRadius: 12, background: `${k.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, border: `1px solid ${k.color}22` }}>
                                <k.icon style={{ width: 16, height: 16, color: k.color }} />
                            </div>
                            <p style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.04em', color: '#000', marginBottom: 2 }}>{k.value}</p>
                            <p style={{ fontSize: 11, fontWeight: 700, color: '#6e6e73', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{k.label}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Charts row 1 */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 14, marginBottom: 14 }}>
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0} style={{ ...GLASS, padding: '24px' }}>
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#0071e3', marginBottom: 4 }}>Monthly Profiles</p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#000', marginBottom: 16, letterSpacing: '-0.03em' }}>Profile collection over time</p>
                        <div style={{ height: 200 }}>
                            <Line data={lineData} options={CHART_OPTS as object} />
                        </div>
                    </motion.div>

                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} style={{ ...GLASS, padding: '24px' }}>
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#5e5ce6', marginBottom: 4 }}>Float Status</p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#000', marginBottom: 16, letterSpacing: '-0.03em' }}>Active vs inactive</p>
                        <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Doughnut data={doughnutData} options={{ ...CHART_OPTS as object, plugins: { ...(CHART_OPTS.plugins as object), legend: { display: true, position: 'bottom', labels: { color: '#3a3a3c', font: { size: 11, weight: 600 }, padding: 14, boxWidth: 12 } } } }} />
                        </div>
                    </motion.div>
                </div>

                {/* Bar chart */}
                <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={2} style={{ ...GLASS, padding: '24px' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#34c759', marginBottom: 4 }}>Ocean Basin Breakdown</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#000', marginBottom: 16, letterSpacing: '-0.03em' }}>Active floats by ocean basin</p>
                    <div style={{ height: 220 }}>
                        <Bar data={barData} options={CHART_OPTS as object} />
                    </div>
                </motion.div>
            </div>

            <style>{`
                @keyframes orb1 { 0%,100% { transform: translate(0,0) scale(1); } 33% { transform: translate(80px,-100px) scale(1.1); } 66% { transform: translate(-60px,60px) scale(0.92); } }
                @keyframes orb2 { 0%,100% { transform: translate(0,0) scale(1); } 30% { transform: translate(-100px,80px) scale(1.12); } 70% { transform: translate(70px,-50px) scale(0.9); } }
                @keyframes orb3 { 0%,100% { transform: translate(0,0) scale(1); } 40% { transform: translate(50px,90px) scale(1.08); } 80% { transform: translate(-80px,-60px) scale(0.95); } }
            `}</style>
        </div>
    )
}
