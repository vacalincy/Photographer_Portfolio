import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type MouseEvent,
} from 'react'
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import SplitText from '@/components/ui/SplitText'
import { CONTACT_METHODS, EASE_OUT, SECTION_IDS } from '@/constants'
import { useContactForm } from '@/hooks/useContactForm'
import { usePortfolioContent } from '@/hooks/usePortfolioContent'
import type { ContactMethod } from '@/types'

type FieldName = 'name' | 'email' | 'contactDetail' | 'message'

const BOOKING_NOTES = [
  'Base: Linz, Austria (available for travel by arrangement)',
  'Pricing & format discussed personally, curated or spontaneous',
  '100% personal reply directly from me, no automated lists',
] as const

function StarIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="mt-1 h-3.5 w-3.5 shrink-0 text-paper/75"
    >
      <path
        d="M8 1.25L9.65 6.35L14.75 8L9.65 9.65L8 14.75L6.35 9.65L1.25 8L6.35 6.35L8 1.25Z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function Contact() {
  const reduced = Boolean(useReducedMotion())
  const { site } = usePortfolioContent()
  const { formData, state, handleChange, handleSubmit, reset } = useContactForm()
  const [sentVia, setSentVia] = useState<ContactMethod>('Email')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({})

  const stageRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const confirmHeadingRef = useRef<HTMLHeadingElement>(null)
  const copyTimerRef = useRef<number | null>(null)

  // Пружинный студийный блик из блока How It Works (0 React re-renders)
  const rawX = useMotionValue(380)
  const rawY = useMotionValue(260)
  const lightX = useSpring(rawX, { stiffness: 145, damping: 24, mass: 0.6 })
  const lightY = useSpring(rawY, { stiffness: 145, damping: 24, mass: 0.6 })
  const spotlightBg = useMotionTemplate`radial-gradient(600px circle at ${lightX}px ${lightY}px, rgba(244, 244, 242, 0.085), transparent 72%)`

  const loading = state === 'loading'
  const needsDetail = formData.preferredContact !== 'Email'
  const isPhoneLike =
    formData.preferredContact === 'Phone / SMS' ||
    formData.preferredContact === 'WhatsApp' ||
    formData.preferredContact === 'Signal'

  const pillSpring = reduced
    ? { duration: 0.15 }
    : { type: 'spring' as const, stiffness: 360, damping: 32 }

  const reveal = (delay = 0) =>
    reduced
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.1 },
          transition: { duration: 0.2 },
        }
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.1 },
          transition: { duration: 0.52, delay, ease: EASE_OUT },
        }

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    rawX.set(e.clientX - rect.left)
    rawY.set(e.clientY - rect.top)
  }

  const getValidationMessage = (
    el: HTMLInputElement | HTMLTextAreaElement,
  ): string => {
    if (el.validity.valid) return ''
    if (el.validity.valueMissing) {
      if (el.name === 'name') return 'Please enter your name.'
      if (el.name === 'email') return 'Please enter your email address.'
      if (el.name === 'contactDetail') {
        return isPhoneLike
          ? 'Please enter your phone number so I can reach you.'
          : `Please enter your ${formData.preferredContact} handle or number.`
      }
      return 'Tell me a few words about your shoot idea or timing.'
    }
    if (el.validity.typeMismatch && el.name === 'email') {
      return 'Enter a valid email address in the format you@example.com.'
    }
    return 'Please check this field.'
  }

  // Валидация только после завершения ввода (blur) и мгновенное снятие ошибки при исправлении (input)
  const handleFieldBlur = (
    e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const el = e.currentTarget
    const field = el.name as FieldName
    if (!el.value.trim()) return
    const msg = getValidationMessage(el)
    setFieldErrors((prev) => {
      if ((prev[field] ?? '') === msg) return prev
      const next = { ...prev }
      if (msg) next[field] = msg
      else delete next[field]
      return next
    })
  }

  const handleFieldInput = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    handleChange(e)
    const el = e.currentTarget
    const field = el.name as FieldName
    if (fieldErrors[field] && el.validity.valid) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (loading) return

    const formEl = formRef.current
    if (formEl && !formEl.checkValidity()) {
      const nextErrors: Partial<Record<FieldName, string>> = {}
      let firstInvalid: HTMLElement | null = null
      const controls = Array.from(formEl.elements).filter(
        (node): node is HTMLInputElement | HTMLTextAreaElement =>
          (node instanceof HTMLInputElement && node.type !== 'radio') ||
          node instanceof HTMLTextAreaElement,
      )
      for (const ctrl of controls) {
        if (!ctrl.validity.valid) {
          nextErrors[ctrl.name as FieldName] = getValidationMessage(ctrl)
          if (!firstInvalid) firstInvalid = ctrl
        }
      }
      setFieldErrors(nextErrors)
      firstInvalid?.focus()
      return
    }

    setFieldErrors({})
    setSentVia(formData.preferredContact)
    void handleSubmit()
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopiedEmail(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  useEffect(() => {
    if (state === 'success') {
      confirmHeadingRef.current?.focus()
    }
  }, [state])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby="contact-heading"
      className="px-5 pb-12 pt-24 text-paper sm:px-6 md:px-12 md:pb-16 md:pt-52"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Спокойный заголовок над витриной формы с побуквенным проявлением */}
        <SplitText
          as="h2"
          id="contact-heading"
          segments={[
            { text: `${site.contactHeadingLead} ` },
            { text: site.contactHeadingAccent, className: 'italic text-paper/45' },
          ]}
          stagger={0.022}
          className="font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-paper"
        />

        {/* Внешняя спокойная сцена с вложенным тёмным боксом формы справа */}
        <motion.div
          ref={stageRef}
          {...reveal(0.1)}
          onMouseMove={handleStageMouseMove}
          className="group/stage relative mt-6 overflow-hidden rounded-[24px] bg-white/[0.035] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] sm:p-7 md:mt-8 lg:p-9"
        >
          {/* Пружинный студийный свет за карточкой на десктопе */}
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: spotlightBg }}
              className="pointer-events-none absolute inset-0 hidden rounded-[32px] opacity-0 transition-opacity duration-500 group-hover/stage:opacity-100 lg:block"
            />
          )}

          <div className="relative z-10 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Левая часть витрины: призыв, факты доверия и быстрые контакты */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:py-2">
              <div>
                <SplitText
                  as="h3"
                  delay={0.08}
                  stagger={0.02}
                  segments={[
                    { text: 'Have an idea? ' },
                    { text: 'Tell me.', className: 'italic text-paper/50' },
                  ]}
                  className="font-serif text-[clamp(1.65rem,2.6vw,2.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-paper"
                />

                <motion.p
                  {...reveal(0.16)}
                  className="mt-4 max-w-[42ch] text-pretty font-sans text-sm font-light leading-[1.68] text-paper/68 md:text-[0.95rem]"
                >
                  Share the mood, visual references or timing you have in mind,
                  whether you want a planned creative concept or a spontaneous
                  portrait session.
                </motion.p>

                <ul className="mt-8 space-y-3.5">
                  {BOOKING_NOTES.map((note, idx) => (
                    <motion.li
                      key={note}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: reduced ? 0.2 : 0.46,
                        delay: reduced ? 0 : 0.18 + idx * 0.07,
                        ease: EASE_OUT,
                      }}
                      className="flex items-start gap-3 font-sans text-sm font-normal leading-relaxed text-paper/80"
                    >
                      <StarIcon />
                      <span>{note}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Прямые контакты в один клик (копирование почты + Instagram) */}
              <div className="space-y-3">
                <p className="eyebrow text-paper/40">Direct channels</p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void copyEmail()}
                    aria-label={`Copy email address ${site.email}`}
                    className="pressable inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#0D0D0D]/75 px-4 py-2.5 font-sans text-sm font-light text-paper hover:bg-[#0D0D0D]"
                  >
                    <span className="break-all">{site.email}</span>
                    <span className="rounded-full bg-white/[0.09] px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-paper/85">
                      {copiedEmail ? 'Copied' : 'Copy'}
                    </span>
                  </button>

                  <a
                    href={site.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0D0D0D]/75 px-4 py-2.5 font-sans text-sm font-light text-paper hover:bg-[#0D0D0D]"
                  >
                    <span>{site.instagramHandle}</span>
                    <span aria-hidden="true" className="text-paper/60">
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Правая часть: вложенный глубокий тёмный бокс формы */}
            <motion.div
              initial={
                reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{
                duration: reduced ? 0.2 : 0.58,
                delay: reduced ? 0 : 0.14,
                ease: EASE_OUT,
              }}
              className="lg:col-span-7"
            >
              <div className="rounded-[20px] bg-[#0D0D0D]/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-7">
                <AnimatePresence mode="popLayout" initial={false}>
                  {state === 'success' ? (
                    <motion.div
                      key="contact-success"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      transition={{ duration: reduced ? 0.15 : 0.28, ease: EASE_OUT }}
                      className="flex min-h-[380px] flex-col justify-between py-4"
                    >
                      <div>
                        <span className="inline-flex items-center rounded-full bg-white/[0.08] px-3.5 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-paper/85">
                          Inquiry delivered
                        </span>

                        <h4
                          ref={confirmHeadingRef}
                          tabIndex={-1}
                          className="mt-6 font-serif text-[clamp(2.25rem,4vw,3.4rem)] font-normal leading-[1.05] text-paper outline-none"
                        >
                          Thank you.
                        </h4>

                        <p
                          role="status"
                          className="mt-4 max-w-md font-sans text-sm font-light leading-[1.7] text-paper/70 md:text-base"
                        >
                          Your message is in. I will get back to you
                          personally
                          {sentVia === 'Email' ? ' by email' : ` via ${sentVia}`}.
                        </p>
                      </div>

                      <div className="pt-8">
                        <button
                          type="button"
                          onClick={() => {
                            setFieldErrors({})
                            reset()
                          }}
                          className="uiverse-cta-btn eyebrow"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-2">
                            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                          </svg>
                          <span className="text">Send Another Note</span>
                          <span aria-hidden="true" className="circle" />
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-1">
                            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                          </svg>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      ref={formRef}
                      key="contact-form"
                      noValidate
                      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                      transition={{ duration: reduced ? 0.15 : 0.24, ease: EASE_OUT }}
                      onSubmit={onSubmit}
                      method="POST"
                      action="/api/contact"
                      aria-labelledby="contact-heading"
                      className="space-y-5"
                    >
                      {/* Скрытое honeypot-поле от спам-ботов */}
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        value={formData.website ?? ''}
                        onChange={handleFieldInput}
                        className="hidden"
                      />

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="eyebrow mb-2 block text-paper/55"
                          >
                            Your name <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            required
                            maxLength={100}
                            autoComplete="name"
                            enterKeyHint="next"
                            value={formData.name}
                            onChange={handleFieldInput}
                            onBlur={handleFieldBlur}
                            aria-invalid={fieldErrors.name ? 'true' : 'false'}
                            aria-describedby={
                              fieldErrors.name ? 'contact-name-error' : undefined
                            }
                            placeholder="Jane Doe"
                            className="field-soft"
                          />
                          {fieldErrors.name && (
                            <p
                              id="contact-name-error"
                              className="mt-1.5 font-sans text-xs font-normal text-accent"
                            >
                              {fieldErrors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="contact-email"
                            className="eyebrow mb-2 block text-paper/55"
                          >
                            Email <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            inputMode="email"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            enterKeyHint="next"
                            value={formData.email}
                            onChange={handleFieldInput}
                            onBlur={handleFieldBlur}
                            aria-invalid={fieldErrors.email ? 'true' : 'false'}
                            aria-describedby={
                              fieldErrors.email ? 'contact-email-error' : undefined
                            }
                            placeholder="you@example.com"
                            className="field-soft"
                          />
                          {fieldErrors.email && (
                            <p
                              id="contact-email-error"
                              className="mt-1.5 font-sans text-xs font-normal text-accent"
                            >
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Скользящая пружинная капсула выбора мессенджера (эффект из предыдущего блока) */}
                      <fieldset>
                        <legend className="eyebrow mb-2.5 text-paper/55">
                          Preferred reply channel
                        </legend>
                        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-white/[0.03] p-1.5">
                          {CONTACT_METHODS.map((method) => {
                            const checked = formData.preferredContact === method
                            return (
                              <label key={method} className="relative cursor-pointer">
                                <input
                                  type="radio"
                                  name="preferredContact"
                                  value={method}
                                  checked={checked}
                                  onChange={handleChange}
                                  className="peer sr-only"
                                />
                                {checked && (
                                  <motion.span
                                    layoutId="contact-method-pill"
                                    transition={pillSpring}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 rounded-xl bg-paper shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
                                  />
                                )}
                                <span
                                  className={`pressable relative z-10 inline-flex min-h-[42px] items-center rounded-xl px-3 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.11em] transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-paper sm:min-h-[40px] sm:px-3.5 ${
                                    checked
                                      ? 'text-ink'
                                      : 'text-paper/65 hover:text-paper'
                                  }`}
                                >
                                  {method}
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </fieldset>

                      <AnimatePresence initial={false}>
                        {needsDetail && (
                          <motion.div
                            key="contact-detail-field"
                            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                            transition={{ duration: reduced ? 0.12 : 0.22, ease: EASE_OUT }}
                          >
                            <label
                              htmlFor="contact-detail"
                              className="eyebrow mb-2 block text-paper/55"
                            >
                              {formData.preferredContact === 'Phone / SMS'
                                ? 'Phone number'
                                : `${formData.preferredContact} handle or number`}{' '}
                              <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id="contact-detail"
                              name="contactDetail"
                              type={isPhoneLike ? 'tel' : 'text'}
                              inputMode={isPhoneLike ? 'tel' : 'text'}
                              required
                              maxLength={100}
                              autoComplete={isPhoneLike ? 'tel' : 'off'}
                              autoCorrect="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              enterKeyHint="next"
                              value={formData.contactDetail}
                              onChange={handleFieldInput}
                              onBlur={handleFieldBlur}
                              aria-invalid={
                                fieldErrors.contactDetail ? 'true' : 'false'
                              }
                              aria-describedby={
                                fieldErrors.contactDetail
                                  ? 'contact-detail-error'
                                  : undefined
                              }
                              placeholder={
                                isPhoneLike ? '+43 ...' : '@username or +43 ...'
                              }
                              className="field-soft"
                            />
                            {fieldErrors.contactDetail && (
                              <p
                                id="contact-detail-error"
                                className="mt-1.5 font-sans text-xs font-normal text-accent"
                              >
                                {fieldErrors.contactDetail}
                              </p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="eyebrow mb-2 block text-paper/55"
                        >
                          Shoot details <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          required
                          rows={3}
                          maxLength={2000}
                          value={formData.message}
                          onChange={handleFieldInput}
                          onBlur={handleFieldBlur}
                          aria-invalid={fieldErrors.message ? 'true' : 'false'}
                          aria-describedby={
                            fieldErrors.message ? 'contact-message-error' : undefined
                          }
                          placeholder="Tell me about dates, location, mood or spontaneous timing..."
                          className="field-soft resize-none"
                        />
                        {fieldErrors.message && (
                          <p
                            id="contact-message-error"
                            className="mt-1.5 font-sans text-xs font-normal text-accent"
                          >
                            {fieldErrors.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3 pt-1">
                        <button
                          type="submit"
                          disabled={loading}
                          className="uiverse-cta-btn eyebrow"
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-2">
                            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                          </svg>
                          <span className="text">
                            {loading ? 'Sending...' : 'Send Inquiry'}
                          </span>
                          <span aria-hidden="true" className="circle" />
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-1">
                            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                          </svg>
                        </button>

                        {state === 'error' ? (
                          <p role="alert" className="font-sans text-xs text-accent">
                            Could not send right now. Please write directly to{' '}
                            <a
                              href={`mailto:${site.email}`}
                              className="underline underline-offset-2"
                            >
                              {site.email}
                            </a>
                            .
                          </p>
                        ) : (
                          <p className="font-sans text-xs font-light leading-relaxed text-paper/40">
                            By sending you agree to be contacted personally about
                            your shoot. No newsletters.
                          </p>
                        )}
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
