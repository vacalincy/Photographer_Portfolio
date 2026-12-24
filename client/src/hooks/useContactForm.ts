import { useState, type ChangeEvent } from 'react'
import type { ContactFormData } from '@/types'
import { sendContactForm } from '@/utils/api'

export type FormState = 'idle' | 'loading' | 'success' | 'error'

const INITIAL_DATA: ContactFormData = {
  name: '',
  email: '',
  preferredContact: 'Email',
  contactDetail: '',
  message: '',
  website: '',
}

export const useContactForm = () => {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_DATA)
  const [state, setState] = useState<FormState>('idle')

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (override?: Partial<ContactFormData>) => {
    setState('loading')
    try {
      await sendContactForm({ ...formData, ...override })
      setState('success')
      setFormData(INITIAL_DATA)
    } catch {
      setState('error')
    }
  }

  const reset = () => setState('idle')

  return { formData, state, handleChange, handleSubmit, reset }
}
