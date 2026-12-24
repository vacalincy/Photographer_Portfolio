import type { ContactFormData, ApiResponse } from '../types'

const API_BASE = '/api'

let cachedWeb3Key: string | null | undefined

async function resolveWeb3FormsKey(): Promise<string | null> {
  if (cachedWeb3Key !== undefined) return cachedWeb3Key

  try {
    const res = await fetch(`${API_BASE}/contact`, { method: 'GET' })
    if (res.ok) {
      const cfg = (await res.json()) as {
        provider?: string
        accessKey?: string
      }
      if (cfg.provider === 'web3forms' && cfg.accessKey) {
        cachedWeb3Key = cfg.accessKey
        return cachedWeb3Key
      }
    }
  } catch {
    // Fallback на серверный POST /api/contact (например, локальный Express)
  }

  cachedWeb3Key = null
  return null
}

/**
 * Отправляет форму контактов:
 * - через клиентский запрос в Web3Forms (требование бесплатного тарифа Web3Forms), если задан WEB3FORMS_KEY
 * - иначе через серверный POST /api/contact (SMTP / Resend)
 */
export const sendContactForm = async (
  data: ContactFormData,
): Promise<ApiResponse> => {
  // Honeypot-проверка
  if (data.website && data.website.trim().length > 0) {
    return { success: true }
  }

  const web3Key = await resolveWeb3FormsKey()

  if (web3Key) {
    const via = data.contactDetail
      ? `${data.preferredContact} (${data.contactDetail})`
      : data.preferredContact

    const w3Res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: web3Key,
        subject: `Portfolio Inquiry — ${data.name.replace(/[\r\n]+/g, ' ')}`,
        from_name: 'Milan Portfolio',
        name: data.name,
        email: data.email,
        replyto: data.email,
        preferred_channel: via,
        message: data.message,
      }),
    })

    const w3Json = (await w3Res.json()) as {
      success?: boolean
      message?: string
    }

    if (!w3Res.ok || !w3Json.success) {
      throw new Error(w3Json.message ?? 'Failed to send message')
    }

    return { success: true }
  }

  const response = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  let result: ApiResponse = { success: false }
  try {
    result = (await response.json()) as ApiResponse
  } catch {
    result = { success: false, error: 'Failed to send message' }
  }

  if (!response.ok) {
    throw new Error(result.error ?? 'Failed to send message')
  }

  return result
}
