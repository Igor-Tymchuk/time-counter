'use client'

import { useEffect, useRef, useState } from 'react'
import RomanticCalendar from '@/components/romantic-calendar'
import useSWR from 'swr'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, Leaf, Mail, Music2, Pause, Play, Star, X } from 'lucide-react'

const copy = {
  UA: {
    star: 'Відкрити фотослайдшоу', envelope: 'Відкрити лист', galleryTitle: "Пам'ять оновлено", letterTitle: 'Кілька слів для тебе', close: 'Закрити', previous: 'Попереднє фото', next: 'Наступне фото', play: 'Увімкнути музику', pause: 'Поставити музику на паузу', loading: 'Збираємо наші миті…', loadError: 'Не вдалося завантажити фото. Спробуй ще раз.', noPhotos: 'Додай фотографії до папки зі спогадами.', musicError: 'Музику не вдалося відтворити в цьому браузері.', letter: 'Ліано, коли я думаю про нас, згадую не лише особливі події, а й тихі миті: твою усмішку, тепло поруч і відчуття, що день стає світлішим. Дякую тобі за щирість, ніжність і спокій, які ти приносиш у моє життя. Поруч із тобою хочеться помічати дрібниці, берегти кожну мить і створювати ще багато прекрасних спогадів. Ти дуже дорога мені. Я люблю тебе — сьогодні, завтра й у кожному нашому дні. Я хочу бути тим, хто уважно слухає, щиро радіє твоїм перемогам і підтримує у непрості дні. Мрію про ще безліч наших ранків, подорожей і вечорів, коли достатньо просто триматися за руки. Нехай поруч зі мною ти завжди відчуваєш себе коханою, важливою й собою.'
  },
  PL: {
    star: 'Otwórz pokaz zdjęć', envelope: 'Otwórz list', galleryTitle: 'Pamięć zaktualizowana', letterTitle: 'Kilka słów dla Ciebie', close: 'Zamknij', previous: 'Poprzednie zdjęcie', next: 'Następne zdjęcie', play: 'Włącz muzykę', pause: 'Wstrzymaj muzykę', loading: 'Zbieramy nasze chwile…', loadError: 'Nie udało się wczytać zdjęć. Spróbuj ponownie.', noPhotos: 'Dodaj zdjęcia do folderu wspomnień.', musicError: 'Nie udało się odtworzyć muzyki w tej przeglądarce.', letter: 'Liano, kiedy myślę o nas, wracają do mnie nie tylko wyjątkowe wydarzenia, ale też ciche chwile: Twój uśmiech, bliskość i poczucie, że dzień staje się jaśniejszy. Dziękuję Ci za szczerość, czułość i spokój, które wnosisz w moje życie. Przy Tobie chcę dostrzegać drobiazgi, zatrzymywać piękne chwile i tworzyć kolejne wspomnienia. Jesteś dla mnie bardzo ważna. Kocham Cię — dziś, jutro i każdego naszego dnia. Chcę być osobą, która uważnie słucha, cieszy się z Twoich sukcesów i jest przy Tobie w trudniejsze dni. Marzę o kolejnych wspólnych porankach, podróżach i wieczorach, kiedy wystarczy trzymać się za ręce. Chcę, żebyś zawsze czuła się przy mnie kochana, ważna i sobą.'
  },
  EN: {
    star: 'Open the photo slideshow', envelope: 'Open the letter', galleryTitle: 'Memory updated', letterTitle: 'A few words for you', close: 'Close', previous: 'Previous photo', next: 'Next photo', play: 'Play music', pause: 'Pause music', loading: 'Gathering our moments…', loadError: 'Could not load the photos. Please try again.', noPhotos: 'Add photos to the memories folder.', musicError: 'Music could not play in this browser.', letter: 'Liana, when I think of us, I remember not only the big occasions, but the quiet moments too: your smile, the warmth of being near you, and the way a day seems brighter together. Thank you for the honesty, tenderness, and calm you bring into my life. With you, I want to notice the little things, treasure each moment, and make many more beautiful memories. You mean so much to me. I love you — today, tomorrow, and in every day we share. I want to be the person who listens closely, celebrates your joys, and stays beside you on the harder days. I dream of more shared mornings, little adventures, and evenings when holding hands is enough. I hope you always feel loved, cherished, and completely yourself with me.'
  },
  HY: {
    star: 'Բացել լուսանկարների սլայդշոուն', envelope: 'Բացել նամակը', galleryTitle: 'Հիշողությունը թարմացվել է', letterTitle: 'Մի քանի խոսք քեզ', close: 'Փակել', previous: 'Նախորդ լուսանկարը', next: 'Հաջորդ լուսանկարը', play: 'Միացնել երաժշտությունը', pause: 'Դադարեցնել երաժշտությունը', loading: 'Հավաքում ենք մեր պահերը…', loadError: 'Չհաջողվեց բեռնել լուսանկարները։ Կրկին փորձիր։', noPhotos: 'Ավելացրու լուսանկարները հիշողությունների պանակում։', musicError: 'Այս դիտարկիչում երաժշտությունը չհաջողվեց միացնել։', letter: 'Լիանա, երբ մտածում եմ մեր մասին, հիշում եմ ոչ միայն կարևոր իրադարձությունները, այլև լուռ պահերը՝ քո ժպիտը, կողքիդ ջերմությունն ու այն զգացումը, որ օրը միասին ավելի լուսավոր է դառնում։ Շնորհակալ եմ քո անկեղծության, քնքշության ու խաղաղության համար։ Քեզ հետ ուզում եմ նկատել մանրուքները, պահպանել ամեն գեղեցիկ պահը և ստեղծել նոր հիշողություններ։ Դու ինձ համար շատ թանկ ես։ Ես սիրում եմ քեզ՝ այսօր, վաղը և մեր յուրաքանչյուր օրը։ Ուզում եմ լինել նա, ով ուշադիր լսում է քեզ, ուրախանում քո հաջողություններով և կողքիդ է դժվար օրերին։ Երազում եմ մեր նոր առավոտների, փոքրիկ ճամփորդությունների ու այն երեկոների մասին, երբ ձեռք ձեռքի բռնելը բավական է։ Թող իմ կողքին միշտ քեզ սիրված, կարևոր ու ազատ զգաս։'
  }
}

const fetchPhotos = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Photo list request failed: ${response.status}`)
  return response.json()
}

const floatingSymbols = [
  { icon: Heart, left: '8%', delay: 0, duration: 6.8, size: 23 },
  { icon: Star, left: '18%', delay: .3, duration: 7.2, size: 19 },
  { icon: Heart, left: '28%', delay: .6, duration: 6.5, size: 21 },
  { icon: Star, left: '38%', delay: .9, duration: 7.8, size: 18 },
  { icon: Leaf, left: '48%', delay: 1.2, duration: 7.4, size: 21 },
  { icon: Heart, left: '58%', delay: 1.5, duration: 6.6, size: 24 },
  { icon: Star, left: '68%', delay: 1.8, duration: 7.1, size: 20 },
  { icon: Heart, left: '78%', delay: .2, duration: 7.6, size: 22 },
  { icon: Star, left: '88%', delay: 2.1, duration: 6.9, size: 19 },
  { icon: Leaf, left: '13%', delay: 2.4, duration: 7.7, size: 20 },
  { icon: Heart, left: '32%', delay: 2.7, duration: 6.7, size: 18 },
  { icon: Star, left: '51%', delay: 3, duration: 7.3, size: 21 },
  { icon: Heart, left: '70%', delay: 1.4, duration: 6.4, size: 19 },
  { icon: Star, left: '91%', delay: .7, duration: 7.5, size: 17 },
]

function FloatingSymbols({ reducedMotion }) {
  if (reducedMotion) return null
  return <div className="letter-particles" aria-hidden="true">{floatingSymbols.map(({ icon: Icon, left, delay, duration, size }, index) => <motion.span key={index} className="letter-particle" style={{ left }} initial={{ opacity: 0, y: 80, rotate: -25 }} animate={{ opacity: [0, .58, .62, .34, 0], y: [80, 0, -160, -360, -560], rotate: [-25, 2, 18, 42, 70], x: [0, index % 2 ? -10 : 10, index % 2 ? 18 : -18, index % 2 ? -8 : 8, 0] }} transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut', times: [0, .12, .38, .72, 1] }}><Icon size={size} fill={Icon === Heart || Icon === Star ? 'currentColor' : 'none'} strokeWidth={1.2} /></motion.span>)}</div>
}

export default function RomanticExperiences({ language = 'EN', reducedMotion = false }) {
  const t = copy[language] || copy.EN
  const [activeDialog, setActiveDialog] = useState(null)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState(1)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicError, setMusicError] = useState(false)
  const [typedText, setTypedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const { data: photos, error: photosError, isLoading } = useSWR(activeDialog === 'gallery' ? '/romantic/photos/index.json' : null, fetchPhotos, { revalidateOnFocus: false, shouldRetryOnError: false })
  const audioRef = useRef(null)
  const audioContextRef = useRef(null)
  const letterScrollRef = useRef(null)
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const audio = new Audio('/romantic/audio/liana-theme.wav')
    audio.loop = true
    audio.preload = 'none'
    audioRef.current = audio
    return () => {
      audio.pause()
      audio.removeAttribute('src')
      audioRef.current = null
      audioContextRef.current?.close()
    }
  }, [])

  useEffect(() => {
    if (activeDialog !== 'letter') return
    setTypedText('')
    setIsTyping(true)

    let character = 0
    let burstCharacters = 0
    let burstLength = 12 + Math.floor(Math.random() * 8)
    let keysUntilClick = 2 + Math.floor(Math.random() * 3)
    let timer

    function typeNextCharacter() {
      character += 1
      const currentCharacter = t.letter[character - 1]
      setTypedText(t.letter.slice(0, character))

      if (!/\s/.test(currentCharacter) && keysUntilClick <= 0) {
        playKeyClick()
        keysUntilClick = 1 + Math.floor(Math.random() * 3)
      } else {
        keysUntilClick -= 1
      }

      if (character >= t.letter.length) {
        setIsTyping(false)
        return
      }

      let delay = 20 + Math.random() * 18
      if (/[,.!?;:—]/.test(currentCharacter)) delay += 120 + Math.random() * 180
      else if (currentCharacter === ' ' && Math.random() < .12) delay += 70 + Math.random() * 110

      burstCharacters += 1
      if (burstCharacters >= burstLength) {
        delay += 160 + Math.random() * 340
        burstCharacters = 0
        burstLength = 12 + Math.floor(Math.random() * 8)
      }

      timer = window.setTimeout(typeNextCharacter, delay)
    }

    timer = window.setTimeout(typeNextCharacter, 80)
    return () => window.clearTimeout(timer)
  }, [activeDialog, t.letter])

  useEffect(() => {
    if (activeDialog !== 'letter' || !isTyping) return
    if (letterScrollRef.current) letterScrollRef.current.scrollTop = letterScrollRef.current.scrollHeight
  }, [activeDialog, isTyping, typedText])

  useEffect(() => {
    if (!activeDialog) return
    const previousFocus = document.activeElement
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus())
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDialog()
        return
      }
      if (activeDialog === 'gallery' && event.key === 'ArrowRight') movePhoto(1)
      if (activeDialog === 'gallery' && event.key === 'ArrowLeft') movePhoto(-1)
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll('button:not([disabled])')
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
  }, [activeDialog, photos?.length])

  function primeKeyboardAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    if (!audioContextRef.current) audioContextRef.current = new AudioContextClass()
    if (audioContextRef.current.state === 'suspended') audioContextRef.current.resume()
  }

  function playKeyClick() {
    const context = audioContextRef.current
    if (!context || context.state !== 'running') return

    const now = context.currentTime
    const duration = .026
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length)

    const noise = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const clickGain = context.createGain()
    noise.buffer = buffer
    filter.type = 'bandpass'
    filter.frequency.value = 1900 + Math.random() * 1100
    filter.Q.value = 1.1
    clickGain.gain.setValueAtTime(.075, now)
    clickGain.gain.exponentialRampToValueAtTime(.0001, now + duration)
    noise.connect(filter)
    filter.connect(clickGain)
    clickGain.connect(context.destination)
    noise.start(now)
    noise.stop(now + duration)

    const keyBody = context.createOscillator()
    const bodyGain = context.createGain()
    keyBody.type = 'triangle'
    keyBody.frequency.setValueAtTime(310 + Math.random() * 90, now)
    keyBody.frequency.exponentialRampToValueAtTime(125, now + .036)
    bodyGain.gain.setValueAtTime(.032, now)
    bodyGain.gain.exponentialRampToValueAtTime(.0001, now + .036)
    keyBody.connect(bodyGain)
    bodyGain.connect(context.destination)
    keyBody.start(now)
    keyBody.stop(now + .038)
  }

  async function openGallery() {
    setActiveDialog('gallery')
    setPhotoIndex(0)
    setMusicError(false)
    try {
      await audioRef.current?.play()
      setMusicPlaying(true)
    } catch {
      setMusicPlaying(false)
      setMusicError(true)
    }
  }

  function openLetter() {
    primeKeyboardAudio()
    setTypedText('')
    setActiveDialog('letter')
  }

  function closeDialog() {
    setActiveDialog(null)
    setMusicPlaying(false)
    setMusicError(false)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }

  async function toggleMusic() {
    if (!audioRef.current) return
    setMusicError(false)
    if (musicPlaying) {
      audioRef.current.pause()
      setMusicPlaying(false)
      return
    }
    try {
      await audioRef.current.play()
      setMusicPlaying(true)
    } catch {
      setMusicError(true)
    }
  }

  function movePhoto(direction) {
    if (!photos?.length) return
    setSlideDirection(direction)
    setPhotoIndex(index => (index + direction + photos.length) % photos.length)
  }

  const currentPhoto = photos?.[photoIndex]

  return <>
    <div className="memory-actions" aria-label={language === 'UA' ? 'Романтичні спогади' : language === 'PL' ? 'Romantyczne wspomnienia' : language === 'HY' ? 'Ռոմանտիկ հիշողություններ' : 'Romantic memories'}>
      <button className="memory-launcher star-launcher" type="button" onClick={openGallery} aria-label={t.star} title={t.star}><Star size={22} fill="currentColor" strokeWidth={1.4} /></button>
      <button className="memory-launcher envelope-launcher" type="button" onClick={openLetter} aria-label={t.envelope} title={t.envelope}><Mail size={21} strokeWidth={1.6} /></button>
      <RomanticCalendar language={language} reducedMotion={reducedMotion} />
    </div>

    <AnimatePresence>
      {activeDialog && <motion.div className="romantic-backdrop" key="romantic-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? .1 : .28 }} onMouseDown={event => { if (event.target === event.currentTarget) closeDialog() }}>
        <motion.section ref={dialogRef} className={`romantic-dialog ${activeDialog === 'letter' ? 'letter-dialog' : 'gallery-dialog'}`} role="dialog" aria-modal="true" aria-labelledby="romantic-dialog-title" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .96, y: 12 }} transition={{ duration: reducedMotion ? .12 : .32, ease: 'easeOut' }} onMouseDown={event => event.stopPropagation()}>
          {activeDialog === 'letter' && <FloatingSymbols reducedMotion={reducedMotion} />}
          <div className="dialog-header">
            <div><p className="dialog-kicker">TIME COUNTER</p><h2 id="romantic-dialog-title">{activeDialog === 'gallery' ? t.galleryTitle : t.letterTitle}</h2></div>
            <button ref={closeButtonRef} type="button" className="dialog-icon-button" onClick={closeDialog} aria-label={t.close} title={t.close}><X size={19} /></button>
          </div>

          {activeDialog === 'gallery' ? <div className="gallery-content">
            {isLoading ? <div className="gallery-state" role="status">{t.loading}</div> : photosError ? <div className="gallery-state" role="alert">{t.loadError}</div> : !photos?.length ? <div className="gallery-state" role="status">{t.noPhotos}</div> : <>
              <div className="photo-stage">
                <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
                  {currentPhoto && <motion.img key={currentPhoto.src} src={currentPhoto.src} alt={currentPhoto.caption?.[language] || currentPhoto.caption?.EN || ''} className="memory-photo" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: slideDirection * 28, scale: .98 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: slideDirection * -28, scale: .98 }} transition={{ duration: reducedMotion ? .14 : .28, ease: 'easeOut' }} draggable="false" />}
                </AnimatePresence>
                <button className="photo-arrow photo-arrow-left" type="button" onClick={() => movePhoto(-1)} aria-label={t.previous}><ChevronLeft size={21} /></button>
                <button className="photo-arrow photo-arrow-right" type="button" onClick={() => movePhoto(1)} aria-label={t.next}><ChevronRight size={21} /></button>
                <span className="photo-counter" aria-live="polite">{photoIndex + 1} / {photos.length}</span>
              </div>
            </>}
            <div className="gallery-controls"><button className="music-toggle" type="button" onClick={toggleMusic} aria-label={musicPlaying ? t.pause : t.play}><Music2 size={16} />{musicPlaying ? <Pause size={14} /> : <Play size={14} />}<span>{musicPlaying ? t.pause : t.play}</span></button><span className="music-status" role="status">{musicError ? t.musicError : ''}</span></div>
          </div> : <div className="letter-scroll" ref={letterScrollRef} role="region" aria-label={t.letterTitle} tabIndex={0}>
            <div className="letter-prose" aria-label={t.letter}><p>{typedText}<span className={`typing-caret ${isTyping ? 'typing-caret-active' : ''}`} aria-hidden="true" /></p><p className="letter-signoff">{typedText.length === t.letter.length ? '♥' : ''}</p></div>
          </div>}
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </>
}
