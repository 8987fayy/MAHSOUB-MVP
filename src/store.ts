import { supabase } from './supabase'
import type { Claim, Plan, Purchase } from './types'

export interface Store {
  purchases(): Promise<Purchase[]>
  addPurchase(p: Omit<Purchase, 'id' | 'created_at'>): Promise<void>
  removePurchase(id: string): Promise<void>
  claims(): Promise<Claim[]>
  addClaim(c: Omit<Claim, 'id' | 'created_at'>): Promise<void>
  progress(): Promise<string[]>
  passLesson(id: string): Promise<void>
  plan(): Promise<Plan>
  setPlan(p: Plan): Promise<void>
}
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)
const ago = (h: number) => new Date(Date.now() - h * 3600e3).toISOString()

export function localStore(prefix = 'mahsoub-demo'): Store {
  const get = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(`${prefix}:${k}`) || '') as T } catch { return d } }
  const set = (k: string, v: unknown) => localStorage.setItem(`${prefix}:${k}`, JSON.stringify(v))
  if (prefix === 'mahsoub-demo' && !localStorage.getItem(`${prefix}:seeded`)) {
    set('purchases', [
      { id: 'd1', store: 'Noon', item: 'Wireless earbuds', amount: 18.5, carrier: 'Aramex', origin: 'Dubai', eta_days: 4, created_at: ago(40) },
      { id: 'd2', store: 'AliExpress', item: 'Phone case set', amount: 6.9, carrier: 'DHL', origin: 'Shenzhen', eta_days: 10, created_at: ago(120) },
      { id: 'd3', store: 'ASOS', item: 'Hoodie', amount: 24, carrier: 'DHL', origin: 'London', eta_days: 6, created_at: ago(200) },
    ])
    set('claims', [{ id: 'c1', purchase_id: 'd3', reason: 'wrong_item', details: 'Received wrong size', created_at: ago(0.02) }])
    localStorage.setItem(`${prefix}:seeded`, '1')
  }
  return {
    purchases: async () => get<Purchase[]>('purchases', []),
    addPurchase: async p => set('purchases', [{ ...p, id: uid(), created_at: new Date().toISOString() }, ...get<Purchase[]>('purchases', [])]),
    removePurchase: async id => set('purchases', get<Purchase[]>('purchases', []).filter(x => x.id !== id)),
    claims: async () => get<Claim[]>('claims', []),
    addClaim: async c => set('claims', [{ ...c, id: uid(), created_at: new Date().toISOString() }, ...get<Claim[]>('claims', [])]),
    progress: async () => get<string[]>('progress', []),
    passLesson: async id => set('progress', Array.from(new Set([...get<string[]>('progress', []), id]))),
    plan: async () => get<Plan>('plan', 'free'),
    setPlan: async p => set('plan', p),
  }
}

export function supaStore(userId: string): Store {
  const db = supabase!
  const chk = (e: { message: string } | null) => { if (e) throw new Error(e.message) }
  return {
    purchases: async () => { const { data, error } = await db.from('purchases').select('*').order('created_at', { ascending: false }); chk(error); return (data || []) as Purchase[] },
    addPurchase: async p => { const { error } = await db.from('purchases').insert({ ...p, user_id: userId }); chk(error) },
    removePurchase: async id => { const { error } = await db.from('purchases').delete().eq('id', id); chk(error) },
    claims: async () => { const { data, error } = await db.from('claims').select('*').order('created_at', { ascending: false }); chk(error); return (data || []).map((c: any) => ({ ...c, details: c.details || '' })) as Claim[] },
    addClaim: async c => { const { error } = await db.from('claims').insert({ ...c, user_id: userId }); chk(error) },
    progress: async () => { const { data, error } = await db.from('progress').select('lesson_id'); chk(error); return (data || []).map((r: any) => r.lesson_id as string) },
    passLesson: async id => { const { error } = await db.from('progress').upsert({ user_id: userId, lesson_id: id, passed: true }); chk(error) },
    plan: async () => { const { data } = await db.from('profiles').select('plan').eq('user_id', userId).maybeSingle(); return ((data as any)?.plan || 'free') as Plan },
    setPlan: async p => { const { error } = await db.from('profiles').upsert({ user_id: userId, plan: p, updated_at: new Date().toISOString() }); chk(error) },
  }
}
