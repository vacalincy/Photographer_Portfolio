/**
 * Форматирует email для отображения (убирает лишние пробелы, lowercase)
 */
export const formatEmail = (email: string): string => email.trim().toLowerCase()

/**
 * Обрезает текст до нужной длины с многоточием
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trimEnd()}...`
}

/**
 * Проверяет, является ли строка валидным email
 */
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Плавный скролл к секции по id
 */
export const scrollToSection = (id: string): void => {
  const element = document.getElementById(id)
  element?.scrollIntoView({ behavior: 'smooth' })
}
