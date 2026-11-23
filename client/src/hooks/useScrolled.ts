import { useState, useEffect } from 'react'

/**
 * Возвращает true, если пользователь проскроллил больше чем на `threshold` пикселей
 * Используй для: изменения стиля навбара при скролле
 */
export const useScrolled = (threshold = 50): boolean => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return scrolled
}
