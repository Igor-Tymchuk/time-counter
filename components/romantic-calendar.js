'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import useSWR from 'swr'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, ChevronLeft, ChevronRight, List as ListIcon, Search, X } from 'lucide-react'

const messages = {
  UA: { open: 'Відкрити календар подій', title: 'Календар подій', calendar: 'Календар', list: 'Список', search: 'Пошук подій…', previous: 'Попередній місяць', next: 'Наступний місяць', loading: 'Завантажуємо події…', error: 'Не вдалося завантажити події.', empty: 'Подій не знайдено.', noDate: 'На цю дату подій немає.', close: 'Закрити', noSelection: 'Обери позначений день, щоб прочитати подію.' },
  PL: { open: 'Otwórz kalendarz wydarzeń', title: 'Kalendarz wydarzeń', calendar: 'Kalendarz', list: 'Lista', search: 'Szukaj wydarzeń…', previous: 'Poprzedni miesiąc', next: 'Następny miesiąc', loading: 'Ładowanie wydarzeń…', error: 'Nie udało się wczytać wydarzeń.', empty: 'Nie znaleziono wydarzeń.', noDate: 'Brak wydarzeń w tym dniu.', close: 'Zamknij', noSelection: 'Wybierz zaznaczony dzień, aby zobaczyć wydarzenie.' },
  EN: { open: 'Open event calendar', title: 'Event calendar', calendar: 'Calendar', list: 'List', search: 'Search events…', previous: 'Previous month', next: 'Next month', loading: 'Loading events…', error: 'Could not load events.', empty: 'No events found.', noDate: 'There are no events on this date.', close: 'Close', noSelection: 'Choose a marked day to read its event.' },
  HY: { open: 'Բացել իրադարձությունների օրացույցը', title: 'Իրադարձությունների օրացույց', calendar: 'Օրացույց', list: 'Ցանկ', search: 'Որոնել իրադարձություններ…', previous: 'Նախորդ ամիս', next: 'Հաջորդ ամիս', loading: 'Բեռնում ենք իրադարձությունները…', error: 'Չհաջողվեց բեռնել իրադարձությունները։', empty: 'Իրադարձություններ չեն գտնվել։', noDate: 'Այս օրը իրադարձություն չկա։', close: 'Փակել', noSelection: 'Ընտրիր նշված օրը՝ իրադարձությունը տեսնելու համար։' },
}

async function fetchEvents(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Events request failed: ${response.status}`)
  return response.json()
}

const localeFor = { UA: 'uk-UA', PL: 'pl-PL', EN: 'en-US', HY: 'hy-AM' }
const dateKey = (month, day) => `${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

export default function RomanticCalendar({ language = 'EN', reducedMotion = false }) {
  const t = messages[language] || messages.EN
  const locale = localeFor[language] || localeFor.EN
  const [isOpen, setIsOpen] = useState(false)
  const [view, setView] = useState('calendar')
  const [search, setSearch] = useState('')
  const [monthCursor, setMonthCursor] = useState(() => new Date(2026, 11, 1))
  const [selectedDate, setSelectedDate] = useState(null)
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const { data: events, error, isLoading } = useSWR(isOpen ? '/romantic/events.json' : null, fetchEvents, { revalidateOnFocus: false, shouldRetryOnError: false })

  useEffect(() => {
    setMonthCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const previousFocus = document.activeElement
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus())
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCalendar()
      } else if (view === 'calendar' && event.key === 'ArrowRight') {
        changeMonth(1)
      } else if (view === 'calendar' && event.key === 'ArrowLeft') {
        changeMonth(-1)
      } else if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])')
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [isOpen, view])

  const sortedEvents = useMemo(() => [...(events || [])].sort((a, b) => a.date.localeCompare(b.date)), [events])
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale)
    if (!query) return sortedEvents
    return sortedEvents.filter(event => {
      const [month, day] = event.date.split('-').map(Number)
      const numericDate = `${day}.${month}`
      return `${event.title?.[language] || event.title?.EN || ''} ${numericDate} ${event.date}`.toLocaleLowerCase(locale).includes(query)
    })
  }, [language, locale, search, sortedEvents])

  const year = monthCursor.getFullYear()
  const month = monthCursor.getMonth()
  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(monthCursor)
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 0, 5 + index)))
  const leadingDays = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cellCount = Math.ceil((leadingDays + daysInMonth) / 7) * 7
  const eventsForMonth = filteredEvents.filter(event => Number(event.date.slice(0, 2)) === month + 1)
  const eventMap = new Map(eventsForMonth.map(event => [event.date, event]))
  const selectedEvent = selectedDate ? eventMap.get(selectedDate.slice(5)) : null
  const localeDate = (event) => {
    const [eventMonth, eventDay] = event.date.split('-').map(Number)
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(new Date(2026, eventMonth - 1, eventDay))
  }

  function closeCalendar() {
    setIsOpen(false)
    setSearch('')
    setSelectedDate(null)
  }

  function changeMonth(direction) {
    setMonthCursor(current => new Date(current.getFullYear(), current.getMonth() + direction, 1))
    setSelectedDate(null)
  }

  function toggleView(nextView) {
    setView(nextView)
    setSelectedDate(null)
  }

  return <>
    <button className="memory-launcher calendar-launcher" type="button" onClick={() => setIsOpen(true)} aria-label={t.open} title={t.open}><CalendarDays size={20} strokeWidth={1.6} /></button>
    <AnimatePresence>
      {isOpen && <motion.div className="romantic-backdrop" key="calendar-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? .1 : .28 }} onMouseDown={event => { if (event.target === event.currentTarget) closeCalendar() }}>
        <motion.section ref={dialogRef} className="romantic-dialog calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="events-title" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .96, y: 12 }} transition={{ duration: reducedMotion ? .12 : .32, ease: 'easeOut' }} onMouseDown={event => event.stopPropagation()}>
          <div className="dialog-header">
            <div><p className="dialog-kicker">TIME COUNTER</p><h2 id="events-title">{t.title}</h2></div>
            <button ref={closeButtonRef} type="button" className="dialog-icon-button" onClick={closeCalendar} aria-label={t.close} title={t.close}><X size={19} /></button>
          </div>
          <div className="calendar-content">
            <div className="calendar-tools">
              <label className="calendar-search"><Search size={16} aria-hidden="true" /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} /></label>
              <div className="calendar-view-toggle" role="group" aria-label={t.title}>
                <button type="button" className={view === 'calendar' ? 'active' : ''} aria-pressed={view === 'calendar'} onClick={() => toggleView('calendar')} aria-label={t.calendar} title={t.calendar}><CalendarDays size={17} /></button>
                <button type="button" className={view === 'list' ? 'active' : ''} aria-pressed={view === 'list'} onClick={() => toggleView('list')} aria-label={t.list} title={t.list}><ListIcon size={18} /></button>
              </div>
            </div>
            {isLoading ? <div className="calendar-state" role="status">{t.loading}</div> : error ? <div className="calendar-state" role="alert">{t.error}</div> : view === 'calendar' ? <>
              <div className="calendar-month-bar">
                <button type="button" className="calendar-nav" onClick={() => changeMonth(-1)} aria-label={t.previous}><ChevronLeft size={18} /></button>
                <h3>{monthTitle}</h3>
                <button type="button" className="calendar-nav" onClick={() => changeMonth(1)} aria-label={t.next}><ChevronRight size={18} /></button>
              </div>
              <div className="calendar-weekdays" aria-hidden="true">{weekdays.map((weekday, index) => <span key={index}>{weekday}</span>)}</div>
              <div className="calendar-grid" role="grid" aria-label={monthTitle}>
                {Array.from({ length: cellCount }, (_, index) => {
                  const day = index - leadingDays + 1
                  if (day < 1 || day > daysInMonth) return <span className="calendar-day-empty" key={`empty-${index}`} aria-hidden="true" />
                  const key = dateKey(month, day)
                  const event = eventMap.get(key)
                  const selected = selectedDate === `${year}-${key}`
                  const labelDate = new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(new Date(year, month, day))
                  return <button key={key} type="button" role="gridcell" className={`calendar-day ${event ? 'has-event' : ''} ${selected ? 'selected' : ''}`} aria-label={event ? `${labelDate} — ${event.title?.[language] || event.title?.EN}` : labelDate} aria-pressed={selected} onClick={() => setSelectedDate(`${year}-${key}`)}><span>{day}</span>{event && <i aria-hidden="true" />}</button>
                })}
              </div>
              <div className="calendar-selection" aria-live="polite">{selectedDate ? selectedEvent ? <><time>{localeDate(selectedEvent)}</time><strong>{selectedEvent.title?.[language] || selectedEvent.title?.EN}</strong></> : <span>{t.noDate}</span> : <span>{t.noSelection}</span>}</div>
            </> : filteredEvents.length ? <ul className="event-list">{filteredEvents.map(event => <li key={event.date}><time dateTime={`2026-${event.date}`}>{localeDate(event)}</time><span>{event.title?.[language] || event.title?.EN}</span></li>)}</ul> : <div className="calendar-state" role="status">{t.empty}</div>}
          </div>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </>
}
