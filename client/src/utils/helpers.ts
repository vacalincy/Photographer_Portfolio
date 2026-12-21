export const pad2 = (n: number): string => String(n).padStart(2, '0')

/**
 * Точное выравнивание секции при навигации:
 * - Компактные секции (About, Process, Contact) центрируются по вертикали под логотипом M.
 * - Галереи (Projects, Additional Work) становятся ровно по верхней кромке без захвата предыдущего блока.
 */
export function scrollToSection(id: string, reduced = false): void {
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth'

  if (id === 'home') {
    window.scrollTo({ top: 0, behavior })
    return
  }

  const section = document.getElementById(id)
  if (!section) return

  const scrollY = window.scrollY
  const vh = window.innerHeight
  const sectionTop = section.getBoundingClientRect().top + scrollY

  if (id === 'projects') {
    window.scrollTo({ top: Math.max(0, Math.round(sectionTop)), behavior })
    return
  }

  const content =
    section.querySelector<HTMLElement>(':scope > .mx-auto') ?? section
  const contentRect = content.getBoundingClientRect()
  const contentTop = contentRect.top + scrollY
  const contentHeight = contentRect.height

  const headerClearance = vh >= 760 ? 96 : 80

  let targetTop: number
  if (contentHeight <= vh - headerClearance - 24) {
    const centeredOffset = Math.max(
      headerClearance,
      (vh - contentHeight) / 2 + 16,
    )
    targetTop = contentTop - centeredOffset
  } else {
    targetTop = contentTop - headerClearance
  }

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
  const clampedTop = Math.max(sectionTop, Math.min(targetTop, maxScroll))

  window.scrollTo({ top: Math.max(0, Math.round(clampedTop)), behavior })
}
