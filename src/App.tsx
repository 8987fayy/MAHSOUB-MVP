import { useCallback, useEffect, useState } from 'react'
import { useApp } from './context'
import { Logo } from './components/ui'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Track from './pages/Track'
import Protect from './pages/Protect'
import AI from './pages/AI'
import Academy from './pages/Academy'
import Plans from './pages/Plans'
import type { Claim, Plan, Purchase } from './types'
export interface Data { purchases: Purchase[]; claims: Claim[]; progress: string[]; plan: Plan; refresh: () => void }
const TABS = [['home', '🏠'], ['track', '📍'], ['protect', '🛡️'], ['ai', '🤖'], ['academy', '🎓']] as const
export default function App() {
  const { mode, store, tr, lang, setLang, signOut, ready, startDemo } = useApp()
  const [tab, setTab] = useState<string>('home')
  const [d, setD] = useState<Omit<Data, 'refresh'>>({ purchases: [], claims: [], progress: [], plan: 'free' })
  const [err, setErr] = useState(''); const [, tick] = useState(0)
  const refresh = useCallback(async () => {
    if (!store) return
    try { const [purchases, claims, progress, plan] = await Promise.all([store.purchases(), store.claims(), store.progress(), store.plan()]); setD({ purchases, claims, progress, plan }); setErr('') }
    catch (e: any) { setErr(e.message || tr('error')) }
  }, [store])
  useEffect(() => { refresh() }, [refresh])
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 15000); return () => clearInterval(i) }, [])
  if (!ready) return <div className="p-10 text-center text-brand">{tr('loading')}</div>
  if (mode === 'none' || !store) return <Auth openAcademy={() => { setTab("academy"); startDemo() }} />
  const data: Data = { ...d, refresh }
  return (
    <div className="max-w-md mx-auto min-h-full flex flex-col bg-brand-light">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur px-4 py-3 flex items-center justify-between border-b border-blue-100 noprint">
        <Logo size={34} />
        <div className="flex items-center gap-3 text-sm font-semibold text-brand">
          <button onClick={() => setTab('plans')}>💎 {tr(d.plan === 'free' ? 'free' : d.plan)}</button>
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{tr('lang')}</button>
          <button onClick={signOut} aria-label={tr('logout')}>⎋</button>
        </div>
      </header>
      {mode === 'demo' && <div className="bg-amber-100 text-amber-800 text-xs text-center py-1 noprint">{tr('demoBanner')}</div>}
      {err && <div className="bg-red-100 text-red-700 text-xs text-center py-1">{err}</div>}
      <main className="flex-1 p-4 pb-28">
        {tab === 'home' && <Home d={data} go={setTab} />}
        {tab === 'track' && <Track d={data} />}
        {tab === 'protect' && <Protect d={data} go={setTab} />}
        {tab === 'ai' && <AI d={data} go={setTab} />}
        {tab === 'academy' && <Academy d={data} />}
        {tab === 'plans' && <Plans d={data} back={() => setTab('home')} />}
      </main>
      <nav className="fixed bottom-0 inset-x-0 z-30 noprint"><div className="max-w-md mx-auto bg-white border-t border-blue-100 grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {TABS.map(([t, i]) => <button key={t} onClick={() => setTab(t)} className={`py-2 flex flex-col items-center text-xs font-semibold ${tab === t ? 'text-brand' : 'text-slate-400'}`}><span className={`text-xl ${tab === t ? '' : 'grayscale opacity-60'}`}>{i}</span>{tr(t)}</button>)}
      </div></nav>
    </div>
  )
}
