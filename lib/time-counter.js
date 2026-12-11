export const translations = {
  EN: { eyebrow: 'A MOMENT, MADE ETERNAL', heading: 'TIME ELAPSED', intro: 'Every moment becomes a part of your story.', units: ['YEARS', 'MONTHS', 'DAYS', 'HOURS', 'MINUTES', 'SECONDS'], status: 'TIMER STARTED', description: 'Time is running... Every second counts.', copy: 'COPY YOUR TIME', copied: 'COPIED TO CLIPBOARD', copyError: 'Could not copy. Please check clipboard permissions.', fullscreenError: 'Full screen is not available in this browser.', fullscreen: 'Enter full screen', exitFullscreen: 'Exit full screen', language: 'Choose language', footer: 'REAL TIME COUNTER', madeFor: 'EVERY SECOND MATTERS', result: 'Time elapsed', forms: [['year','years'],['month','months'],['day','days'],['hour','hours'],['minute','minutes'],['second','seconds']] },
  UA: { eyebrow: 'МИТЬ, ЩО СТАЄ ВІЧНІСТЮ', heading: 'ЧАС МИНАЄ', intro: 'Кожна мить стає частиною твоєї історії.', units: ['РОКИ', 'МІСЯЦІ', 'ДНІ', 'ГОДИНИ', 'ХВИЛИНИ', 'СЕКУНДИ'], status: 'ТАЙМЕР ЗАПУЩЕНО', description: 'Відлік триває... Кожна секунда має значення.', copy: 'СКОПІЮВАТИ ЧАС', copied: 'СКОПІЙОВАНО', copyError: 'Не вдалося скопіювати. Перевірте доступ до буфера обміну.', fullscreenError: 'Повноекранний режим недоступний у цьому браузері.', fullscreen: 'На весь екран', exitFullscreen: 'Вийти з повного екрана', language: 'Вибрати мову', footer: 'ЛІЧИЛЬНИК РЕАЛЬНОГО ЧАСУ', madeFor: 'КОЖНА СЕКУНДА ВАЖЛИВА', result: 'Минуло', forms: [['рік','роки','років'],['місяць','місяці','місяців'],['день','дні','днів'],['година','години','годин'],['хвилина','хвилини','хвилин'],['секунда','секунди','секунд']] },
  PL: { eyebrow: 'CHWILA, KTÓRA TRWA WIECZNIE', heading: 'CZAS, KTÓRY MINĄŁ', intro: 'Każda chwila staje się częścią Twojej historii.', units: ['LATA', 'MIESIĄCE', 'DNI', 'GODZINY', 'MINUTY', 'SEKUNDY'], status: 'LICZNIK URUCHOMIONY', description: 'Czas płynie... Każda sekunda ma znaczenie.', copy: 'SKOPIUJ SWÓJ CZAS', copied: 'SKOPIOWANO', copyError: 'Nie udało się skopiować. Sprawdź dostęp do schowka.', fullscreenError: 'Tryb pełnoekranowy nie jest dostępny w tej przeglądarce.', fullscreen: 'Włącz pełny ekran', exitFullscreen: 'Wyłącz pełny ekran', language: 'Wybierz język', footer: 'LICZNIK CZASU RZECZYWISTEGO', madeFor: 'KAŻDA SEKUNDA MA ZNACZENIE', result: 'Upłynęło', forms: [['rok','lata','lat'],['miesiąc','miesiące','miesięcy'],['dzień','dni','dni'],['godzina','godziny','godzin'],['minuta','minuty','minut'],['sekunda','sekundy','sekund']] },
}

const keys = ['years', 'months', 'days', 'hours', 'minutes', 'seconds']

// Anchor each calendar month to the original day, clamping at month end.
function addCalendarMonths(start, months) {
  const date = new Date(start)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return date.getTime()
}

export function calculateElapsed(start, now) {
  const end = Math.max(start, now)
  const from = new Date(start)
  const to = new Date(end)
  let totalMonths = Math.max(0, (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth())
  if (addCalendarMonths(start, totalMonths) > end) totalMonths--
  let remainder = Math.max(0, end - addCalendarMonths(start, totalMonths))
  const days = Math.floor(remainder / 86400000); remainder %= 86400000
  const hours = Math.floor(remainder / 3600000); remainder %= 3600000
  const minutes = Math.floor(remainder / 60000); remainder %= 60000
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12, days, hours, minutes, seconds: Math.floor(remainder / 1000) }
}

export function formatResult(elapsed, language) {
  const t = translations[language]
  const plural = new Intl.PluralRules(language === 'UA' ? 'uk' : language.toLowerCase())
  return `${t.result}: ${keys.map((key, index) => {
    const value = elapsed[key]
    const category = plural.select(value)
    const form = category === 'one' ? 0 : category === 'few' ? 1 : language === 'EN' ? 1 : 2
    return `${value} ${t.forms[index][form]}`
  }).join(', ')}.`
}
