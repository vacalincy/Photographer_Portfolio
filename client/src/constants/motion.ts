// Единые кривые и конфигурации Motion (вместо разрозненных значений)
export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const

export const SPRING_UI = {
  type: 'spring' as const,
  duration: 0.4,
  bounce: 0.15,
}
