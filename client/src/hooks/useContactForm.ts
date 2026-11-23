import { useState } from 'react'
import type { ContactFormData } from '../types'
import { sendContactForm } from '../utils/api'

type FormState = 'idle' | 'loading' | 'success' | 'error'

/**
 * Хук для управления формой контактов
 * Возвращает состояние формы, обработчик submit и статус отправки
 */
export const useContactForm = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  })
  const [state, setState] = useState<FormState>('idle')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('loading')

    try {
      await sendContactForm(formData)
      setState('success')
      setFormData({ name: '', email: '', message: '' })
    } catch {
      setState('error')
    }
  }

  return { formData, state, handleChange, handleSubmit }
}
