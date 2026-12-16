import { useCallback, useEffect, useState } from 'react'
import { useApp } from './context'
import { Icon } from './components/Icon'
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
const TABS = [['home', 'home'], ['track', 'track'], ['protect', 'protect'], ['ai', 'ai'], ['academy', 'academy']] as const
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
  const navigate = (t: string) => { setTab(t); window.scrollTo(0, 0) }
  const data: Data = { ...d, refresh }
  return (
    <div className="app-shell">
      <header className="app-header noprint">
        <Logo size={40} />
        <div className="flex items-center gap-3 text-sm font-semibold text-brand">
          <button className="header-plan" onClick={() => navigate('plans')}><Icon name="member" size={18} /> {tr(d.plan === 'free' ? 'free' : d.plan)}</button>
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{tr('lang')}</button>
          <button onClick={signOut} aria-label={tr('logout')}><Icon name="logout" size={19} /></button>
        </div>
      </header>
      {mode === 'demo' && <div className="demo-strip noprint">{tr('demoBanner')}</div>}
      {err && <div className="bg-red-100 text-red-700 text-xs text-center py-1">{err}</div>}
      <main className="app-main">
        {tab === 'home' && <Home d={data} go={navigate} />}
        {tab === 'track' && <Track d={data} />}
        {tab === 'protect' && <Protect d={data} go={navigate} />}
        {tab === 'ai' && <AI d={data} go={navigate} />}
        {tab === 'academy' && <Academy d={data} />}
        {tab === 'plans' && <Plans d={data} back={() => navigate('home')} />}
      </main>
      <nav className="app-nav noprint"><div className="nav-inner">
        {TABS.map(([t, i]) => <button key={t} onClick={() => navigate(t)} aria-current={tab === t ? "page" : undefined} className={`nav-item ${tab === t ? 'is-active' : ''}`}><Icon name={i} />{tr(t)}</button>)}
      </div></nav>
    </div>
  )
}
