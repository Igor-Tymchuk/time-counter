'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Heart, Maximize2, Minimize2 } from 'lucide-react'
import RomanticExperiences from '@/components/romantic-experiences'
import { calculateElapsed, formatResult, translations } from '@/lib/time-counter'

const LANGUAGE_KEY = 'time-counter-language'
const units = ['years', 'months', 'days', 'hours', 'minutes', 'seconds']

function Background() {
  return <div className="atmosphere" aria-hidden="true"><div className="red-haze haze-one" /><div className="red-haze haze-two" /><div className="light-wave wave-one" /><div className="light-wave wave-two" /><div className="light-wave wave-three" /><div className="grain" /><div className="particles"><i /><i /><i /><i /><i /><i /><i /></div></div>
}

function TimeUnit({ value, label, seconds, reducedMotion }) {
  const display = String(value).padStart(2, '0')
  return <div className={`time-unit ${seconds ? 'seconds-unit' : ''}`}>
    <div className="number-wrap" aria-hidden="true">
      {seconds && !reducedMotion ? <AnimatePresence mode="popLayout" initial={false}><motion.span className="time-number" key={display} initial={{ rotateX: -70, opacity: 0, y: -8 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} exit={{ rotateX: 70, opacity: 0, y: 8 }} transition={{ duration: .35, ease: 'easeOut' }}>{display}</motion.span></AnimatePresence> : <span className="time-number">{display}</span>}
    </div>
    <span className="unit-label">{label}</span>
    <span className="sr-only">{display} {label}</span>
  </div>
}

export default function TimeCounter() {
  const [language, setLanguage] = useState('EN')
  const [start, setStart] = useState(null)
  const [now, setNow] = useState(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [message, setMessage] = useState('')
  const [romance, setRomance] = useState(null)
  const [quoteCursor, setQuoteCursor] = useState(0)
  const [quoteSequence, setQuoteSequence] = useState(0)
  const reducedMotion = useReducedMotion()
  const t = translations[language]

  useEffect(() => {
    const current = Date.now()
    const browserLanguage = navigator.language.toLowerCase()
    let storedLanguage = null
    try { storedLanguage = localStorage.getItem(LANGUAGE_KEY) } catch {}
    setLanguage(translations[storedLanguage] ? storedLanguage : browserLanguage.startsWith('uk') ? 'UA' : browserLanguage.startsWith('pl') ? 'PL' : browserLanguage.startsWith('hy') ? 'HY' : 'EN')
    setStart(new Date(2026, 10, 29, 16, 33).getTime())
    setNow(current)
    const update = () => setNow(Date.now())
    const interval = window.setInterval(update, 1000)
    const onVisible = () => { if (document.visibilityState === 'visible') update() }
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisible); document.removeEventListener('fullscreenchange', onFullscreen) }
  }, [])

  useEffect(() => { document.documentElement.lang = language === 'UA' ? 'uk' : language === 'HY' ? 'hy' : language.toLowerCase() }, [language])
  useEffect(() => { if (!message) return; const timeout = window.setTimeout(() => setMessage(''), 2500); return () => window.clearTimeout(timeout) }, [message])
  useEffect(() => { if (!romance) return; const timeout = window.setTimeout(() => setRomance(null), 4600); return () => window.clearTimeout(timeout) }, [romance])

  function changeLanguage(next) {
    setLanguage(next)
    setMessage('')
    setRomance(null)
    try { localStorage.setItem(LANGUAGE_KEY, next) } catch {}
  }
  function revealRomance() {
    if (romance) return
    setRomance({ id: quoteSequence, index: quoteCursor })
    setQuoteSequence(sequence => sequence + 1)
    setQuoteCursor((quoteCursor + 1) % t.quotes.length)
  }
  async function copyResult() {
    if (!start) return
    try { await navigator.clipboard.writeText(formatResult(calculateElapsed(start, Date.now()), language)); setMessage('copied') }
    catch { setMessage('copyError') }
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setMessage('fullscreenError') }
  }
  const elapsed = start && now ? calculateElapsed(start, now) : Object.fromEntries(units.map(unit => [unit, 0]))
  const motionProps = reducedMotion ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: .8, ease: 'easeOut' } }

  return <div className={`app-shell font-sans ${language === 'HY' ? 'armenian' : ''}`}>
    <Background />
    <header className="site-header">
      <a className="brand" href="/" aria-label="Time Counter"><span className="brand-mark"><span /></span><span>TIME<span className="brand-accent">.</span>COUNTER</span></a>
      <div className="header-actions"><div className="language-switch" role="group" aria-label={t.language}>{['UA', 'PL', 'EN', 'HY'].map(code => <button key={code} type="button" onClick={() => changeLanguage(code)} aria-pressed={language === code} className={language === code ? 'active' : ''}>{code}</button>)}</div><span className="header-divider" /><button type="button" className="icon-button fullscreen-button" onClick={toggleFullscreen} aria-label={fullscreen ? t.exitFullscreen : t.fullscreen} title={fullscreen ? t.exitFullscreen : t.fullscreen}>{fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button></div>
    </header>
    <main className="main-content">
      <motion.section className="counter-section" {...motionProps} aria-labelledby="page-heading">
        <p className="dedication">{t.dedication}</p>
        <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}<span className="eyebrow-line" /></div>
        <h1 id="page-heading">{t.heading}</h1>
        <p className="intro">{t.intro}</p>
        <div className="counter-grid" aria-label={t.heading}>{units.map((unit, i) => <TimeUnit key={unit} value={elapsed[unit]} label={t.units[i]} seconds={unit === 'seconds'} reducedMotion={reducedMotion} />)}</div>
        <div className="status-block"><div className="status"><span className="status-dot" />{t.status}</div><p>{t.description}</p></div>
        <button className="copy-button" type="button" onClick={copyResult}>{message === 'copied' ? <Check size={15} /> : <Copy size={15} />}<span>{message === 'copied' ? t.copied : t.copy}</span><ArrowUpRight size={14} className="copy-arrow" /></button>
        <span className="feedback" role="status">{message === 'copyError' ? t.copyError : message === 'fullscreenError' ? t.fullscreenError : ''}</span>
      </motion.section>
    </main>
    <footer className="site-footer"><span>© {new Date().getFullYear()} TIME COUNTER</span><span className="footer-center"><span /> {t.footer}</span><span className="footer-right">{t.madeFor} <span>●</span></span></footer>
    <div className="romance-widget">
      <div className="heart-control">{!romance && <span className="heart-hint">{t.heartHint}</span>}<motion.button className="heart-button" type="button" onClick={revealRomance} aria-label={t.heartLabel} title={t.heartLabel} disabled={Boolean(romance)} animate={reducedMotion ? {} : { scale: [1, 1.18, 1, 1.12, 1] }} transition={reducedMotion ? {} : { duration: 1, ease: 'easeInOut', repeat: Infinity, repeatDelay: .02 }}><Heart size={22} fill="currentColor" strokeWidth={1.5} /></motion.button></div>
    </div>
    <AnimatePresence mode="wait">{romance && <motion.div key={romance.id} className="quote-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}><motion.p className="romance-quote" role="status" aria-live="polite" initial={reducedMotion ? { opacity: 0, fontSize: 22 } : { opacity: 0, fontSize: 42, filter: 'blur(14px)' }} animate={reducedMotion ? { opacity: [0, 1, 1, 0] } : { opacity: [0, 1, 1, 0], fontSize: [42, 22, 22, 18], filter: ['blur(14px)', 'blur(0px)', 'blur(0px)', 'blur(18px)'] }} transition={{ duration: 4.2, times: [0, .14, .72, 1], ease: 'easeInOut' }}>{t.quotes[romance.index]}</motion.p></motion.div>}</AnimatePresence>
    <RomanticExperiences language={language} reducedMotion={reducedMotion} />
  </div>
}
