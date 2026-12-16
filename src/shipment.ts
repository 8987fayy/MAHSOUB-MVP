import type { Purchase } from './types'
export const STAGES: [number, string][] = [[0, 'ordered'], [0.1, 'shipped'], [0.4, 'transit'], [0.75, 'customs'], [0.9, 'outDel'], [1, 'delivered']]
export function fraction(p: Purchase) { return Math.min(1, Math.max(0, (Date.now() - new Date(p.created_at).getTime()) / (p.eta_days * 86400e3))) }
export function stageKey(p: Purchase) { const f = fraction(p); let k = 'ordered'; for (const [t, s] of STAGES) if (f >= t) k = s; return k }
export const isActive = (p: Purchase) => fraction(p) < 1
export function claimStatus(created: string) { const m = (Date.now() - new Date(created).getTime()) / 60000; return m < 1 ? 'submitted' : m < 3 ? 'review' : 'approved' }
export const fmt = (n: number) => n.toFixed(3)
