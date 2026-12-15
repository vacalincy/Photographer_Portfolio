export const pad2 = (n: number): string => String(n).padStart(2, '0')

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

export const formatEmail = (email: string): string => email.trim().toLowerCase()

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const scrollToSection = (id: string): void => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
