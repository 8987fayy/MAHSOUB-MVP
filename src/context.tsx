import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import { supabase } from './supabase'
import { localStore, supaStore, Store } from './store'
import { dict, Lang } from './i18n'

export type Mode = 'none' | 'demo' | 'user'
interface Ctx { lang: Lang; setLang: (l: Lang) => void; tr: (k: string) => string; mode: Mode; email: string; store: Store | null; startDemo: () => void; signOut: () => Promise<void>; ready: boolean }
const C = createContext<Ctx>(null as unknown as Ctx)
export const useApp = () => useContext(C)

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>((localStorage.getItem('lang') as Lang) || (navigator.language.startsWith('ar') ? 'ar' : 'en'))
  const [mode, setMode] = useState<Mode>(localStorage.getItem('demo') ? 'demo' : 'none')
  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [ready, setReady] = useState(!supabase)
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => { apply(data.session); setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => apply(s))
    function apply(s: any) { if (s?.user) { setUserId(s.user.id); setEmail(s.user.email || ''); setMode('user'); localStorage.removeItem('demo') } else { setUserId(null); setMode(m => (m === 'user' ? 'none' : m)) } }
    return () => sub.subscription.unsubscribe()
  }, [])
  const store = useMemo(() => (mode === 'user' && userId ? supaStore(userId) : mode === 'demo' ? localStore() : null), [mode, userId])
  const value: Ctx = {
    lang, setLang: l => { localStorage.setItem('lang', l); setLangS(l) },
    tr: k => dict[lang][k] ?? dict.en[k] ?? k,
    mode, email, store, ready,
    startDemo: () => { localStorage.setItem('demo', '1'); setMode('demo') },
    signOut: async () => { localStorage.removeItem('demo'); if (supabase) await supabase.auth.signOut(); setMode('none'); setUserId(null) },
  }
  return <C.Provider value={value}>{children}</C.Provider>
}
