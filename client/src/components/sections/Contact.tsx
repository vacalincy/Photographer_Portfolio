import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CONTACT, CONTACT_METHODS, EASE_OUT, SECTION_IDS, SITE } from '@/constants'
import type { ContactMethod } from '@/types'
import { useContactForm } from '@/hooks/useContactForm'

export default function Contact() {
  const reduced = Boolean(useReducedMotion())
  const { formData, state, handleChange, handleSubmit, reset } = useContactForm()
  const [sentVia, setSentVia] = useState<ContactMethod>('Email')
  const confirmHeadingRef = useRef<HTMLHeadingElement>(null)

  const loading = state === 'loading'
  const needsDetail = formData.preferredContact !== 'Email'
  const isPhoneMethod = formData.preferredContact === 'Phone / SMS'

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (loading) return
    setSentVia(formData.preferredContact)
    void handleSubmit()
  }

  useEffect(() => {
    if (state === 'success') {
      confirmHeadingRef.current?.focus()
    }
  }, [state])

  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-canvas px-6 py-24 text-white md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-14 md:grid-cols-12 md:gap-16">
          {/* Левая колонка: открытая типографика и прямые каналы связи */}
          <div className="flex flex-col justify-between gap-12 md:col-span-5">
            <div>
              <p className="font-display text-xs font-light uppercase tracking-[0.26em] text-white/55">
                - Contact -
              </p>
              <h2
                id="contact-heading"
                className="mt-5 font-display text-[clamp(1.9rem,4vw,3.4rem)] font-extralight leading-[1.08] tracking-[0.06em] text-white"
              >
                Let’s discuss your idea &amp; pricing personally.
              </h2>
              <p className="mt-5 max-w-md font-sans text-sm font-light leading-relaxed text-white/65 md:text-base">
                Share the mood, references or date you have in mind — or let us know if you are
                up for a spontaneous session in Linz or on location.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <p className="eyebrow mb-1.5 text-white/40">Email</p>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="inline-block break-all font-sans text-base font-light text-white transition-opacity duration-200 hover:opacity-75 md:text-lg"
                >
                  {CONTACT.email}
                </a>
              </div>

              <div>
                <p className="eyebrow mb-1.5 text-white/40">Instagram</p>
                <a
                  href={CONTACT.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-sans text-base font-light text-white transition-opacity duration-200 hover:opacity-75 md:text-lg"
                >
                  {CONTACT.instagram.handle} ↗
                </a>
              </div>

              <p className="max-w-sm font-sans text-sm font-light leading-relaxed text-white/55">
                Prefer a quick message? Reach out via Email, Phone or SMS, WhatsApp, Telegram,
                Signal or Instagram.
              </p>
            </div>
          </div>

          {/* Правая колонка: мягкие поля без подчёркиваний и квадратных рамок */}
          <div className="md:col-span-7">
            <AnimatePresence mode="popLayout" initial={false}>
              {state === 'success' ? (
                <motion.div
                  key="contact-success"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  transition={{ duration: reduced ? 0.15 : 0.28, ease: EASE_OUT }}
                  className="rounded-lg bg-white/[0.04] p-8 md:p-12"
                >
                  <p className="eyebrow text-white/55">Inquiry delivered</p>
                  <h3
                    ref={confirmHeadingRef}
                    tabIndex={-1}
                    className="mt-5 font-display text-3xl font-extralight uppercase tracking-[0.14em] text-white outline-none md:text-5xl"
                  >
                    Thank you.
                  </h3>
                  <p
                    role="status"
                    className="mt-4 max-w-md font-sans text-sm font-light leading-relaxed text-white/70 md:text-base"
                  >
                    Your message has been sent. {SITE.firstName} will reply personally
                    {sentVia === 'Email' ? ' by email' : ` via ${sentVia}`}.
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="eyebrow pressable mt-8 min-h-[44px] rounded-full bg-white/10 px-6 py-3 text-paper hover:bg-paper hover:text-ink"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  transition={{ duration: reduced ? 0.15 : 0.24, ease: EASE_OUT }}
                  onSubmit={onSubmit}
                  method="POST"
                  aria-labelledby="contact-heading"
                  className="space-y-7"
                >
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="eyebrow mb-2.5 block text-white/50">
                        Name <span aria-hidden="true">*</span>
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
                        onChange={handleChange}
                        placeholder="Your name"
                        className="field-soft"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="eyebrow mb-2.5 block text-white/50">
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
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="field-soft"
                      />
                    </div>
                  </div>

                  {/* Мягкие скруглённые чипы без квадратных рамок */}
                  <fieldset>
                    <legend className="eyebrow mb-3 text-white/50">
                      Preferred quick contact method
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {CONTACT_METHODS.map((method) => (
                        <label key={method} className="cursor-pointer">
                          <input
                            type="radio"
                            name="preferredContact"
                            value={method}
                            checked={formData.preferredContact === method}
                            onChange={handleChange}
                            className="peer sr-only"
                          />
                          <span className="pressable inline-flex min-h-[44px] items-center rounded-full bg-white/[0.06] px-4 py-2 font-sans text-xs uppercase tracking-[0.12em] text-paper/70 hover:bg-white/10 hover:text-paper peer-checked:bg-paper peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
                            {method}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <AnimatePresence initial={false}>
                    {needsDetail && (
                      <motion.div
                        key="contact-detail-field"
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: reduced ? 0.12 : 0.2, ease: EASE_OUT }}
                      >
                        <label htmlFor="contact-detail" className="eyebrow mb-2.5 block text-white/50">
                          {isPhoneMethod
                            ? 'Phone number'
                            : `${formData.preferredContact} handle or number`}{' '}
                          <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="contact-detail"
                          name="contactDetail"
                          type={isPhoneMethod ? 'tel' : 'text'}
                          required
                          maxLength={100}
                          autoComplete={isPhoneMethod ? 'tel' : 'off'}
                          enterKeyHint="next"
                          value={formData.contactDetail}
                          onChange={handleChange}
                          placeholder={isPhoneMethod ? '+43 ...' : '@username or +43 ...'}
                          className="field-soft"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label htmlFor="contact-message" className="eyebrow mb-2.5 block text-white/50">
                      Shoot idea / details <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={4}
                      maxLength={2000}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell Milan about your idea, desired style, preferred city or spontaneous shoot timing..."
                      className="field-soft resize-y"
                    />
                  </div>

                  {/* Кнопка отправки (Uiverse gharsh11032000_loud-chicken-53 без рамки) */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="uiverse-cta-btn eyebrow"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-2">
                        <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                      </svg>
                      <span className="text">{loading ? 'Sending...' : 'Send Inquiry'}</span>
                      <span aria-hidden="true" className="circle" />
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-1">
                        <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                      </svg>
                    </button>

                    {state === 'error' && (
                      <p role="alert" className="font-sans text-sm text-accent">
                        Could not send right now. Please write directly to {CONTACT.email}.
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
