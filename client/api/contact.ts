import type { IncomingMessage, ServerResponse } from 'node:http'
import nodemailer from 'nodemailer'

type VercelRequest = IncomingMessage & {
  method?: string
  body?: unknown
  headers: Record<string, string | string[] | undefined>
  socket: { remoteAddress?: string }
}

type VercelResponse = ServerResponse & {
  status: (code: number) => VercelResponse
  json: (data: unknown) => void
}

const CONTACT_METHODS = new Set([
  'Email',
  'Phone / SMS',
  'WhatsApp',
  'Telegram',
  'Signal',
  'Instagram',
])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Базовый in-memory лимит: до 5 заявок в час с одного IP на тёплом инстансе
const rateBuckets = new Map<string, { count: number; resetAt: number }>()
const WINDOW_MS = 60 * 60 * 1000
const MAX_REQUESTS = 5

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateBuckets.get(ip)
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  if (entry.count >= MAX_REQUESTS) return true
  entry.count += 1
  return false
}

function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0]?.trim() || 'unknown'
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].split(',')[0]?.trim() || 'unknown'
  }
  return req.socket?.remoteAddress || 'unknown'
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as Record<string, unknown>
  }
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const web3formsKey = process.env.WEB3FORMS_KEY?.trim()
    if (web3formsKey) {
      res.status(200).json({ provider: 'web3forms', accessKey: web3formsKey })
      return
    }
    res.status(200).json({ provider: 'server' })
    return
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    res.status(405).json({ success: false, error: 'Method not allowed' })
    return
  }

  let body: Record<string, unknown>
  try {
    body = await readJsonBody(req)
  } catch {
    res.status(400).json({ success: false, error: 'Invalid request body' })
    return
  }

  // Honeypot-ловушка от ботов: молча отвечаем success, но письмо не отправляем
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(200).json({ success: true })
    return
  }

  const ip = getClientIp(req)
  if (isRateLimited(ip)) {
    res.status(429).json({
      success: false,
      error: 'Too many requests, please try again later.',
    })
    return
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const preferredContact =
    typeof body.preferredContact === 'string' &&
    CONTACT_METHODS.has(body.preferredContact)
      ? body.preferredContact
      : 'Email'
  const contactDetail =
    typeof body.contactDetail === 'string' ? body.contactDetail.trim() : ''

  if (!name || name.length > 100) {
    res.status(400).json({ success: false, error: 'Please enter your name.' })
    return
  }
  if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
    res.status(400).json({ success: false, error: 'Please enter a valid email.' })
    return
  }
  if (preferredContact !== 'Email' && !contactDetail) {
    res.status(400).json({
      success: false,
      error: `Please provide your ${preferredContact} contact.`,
    })
    return
  }
  if (contactDetail.length > 100) {
    res.status(400).json({ success: false, error: 'Contact detail is too long.' })
    return
  }
  if (!message || message.length > 2000) {
    res.status(400).json({
      success: false,
      error: 'Please include a short message (up to 2000 characters).',
    })
    return
  }

  const recipient =
    process.env.RECIPIENT_EMAIL?.trim() || 'milan.cvijetic76@gmail.com'
  const web3formsKey = process.env.WEB3FORMS_KEY?.trim()
  const smtpUser = process.env.SMTP_USER?.trim()
  const smtpPass = process.env.SMTP_PASS?.trim()
  const resendKey = process.env.RESEND_API_KEY?.trim()

  const via = contactDetail ? `${preferredContact} (${contactDetail})` : preferredContact
  const safeName = name.replace(/[\r\n]+/g, ' ')

  const textBody = [
    `New shoot inquiry from ${safeName}`,
    ``,
    `Name: ${safeName}`,
    `Email: ${email}`,
    `Preferred reply channel: ${via}`,
    ``,
    `Shoot details:`,
    message,
  ].join('\n')

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #111113; color: #f4f4f2; border-radius: 16px;">
      <p style="margin: 0 0 8px; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #9a9aa0;">Portfolio Inquiry</p>
      <h2 style="margin: 0 0 20px; font-size: 22px; font-weight: 500; color: #f4f4f2;">New message from ${escapeHtml(safeName)}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #9a9aa0; width: 140px;">Name</td>
          <td style="padding: 8px 0; color: #f4f4f2;">${escapeHtml(safeName)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9a9aa0;">Email</td>
          <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #f4f4f2;">${escapeHtml(email)}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #9a9aa0;">Reply via</td>
          <td style="padding: 8px 0; color: #f4f4f2;">${escapeHtml(via)}</td>
        </tr>
      </table>
      <div style="padding: 16px; background: rgba(255, 255, 255, 0.05); border-radius: 12px; font-size: 14px; line-height: 1.65; color: #e6e6e3;">
        ${escapeHtml(message).replace(/\n/g, '<br />')}
      </div>
    </div>
  `

  // 1. Самый простой способ без паролей: Web3Forms (привязан только к email получателя)
  if (web3formsKey) {
    try {
      const w3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `Portfolio Inquiry — ${safeName}`,
          from_name: 'Milan Portfolio',
          name: safeName,
          email,
          replyto: email,
          preferred_channel: via,
          message,
        }),
      })

      const w3Json = (await w3Res.json()) as { success?: boolean; message?: string }
      if (!w3Res.ok || !w3Json.success) {
        console.error('Web3Forms error:', w3Res.status, w3Json)
        res.status(502).json({ success: false, error: 'Failed to send message' })
        return
      }

      res.status(200).json({ success: true })
      return
    } catch (err) {
      console.error('Web3Forms handler error:', err)
      res.status(500).json({ success: false, error: 'Failed to send message' })
      return
    }
  }

  // 2. Прямой SMTP (Gmail / любой почтовый провайдер без посредников)
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      })

      await transporter.sendMail({
        from: `"Milan Portfolio" <${smtpUser}>`,
        to: recipient,
        replyTo: email,
        subject: `Portfolio Inquiry — ${safeName}`,
        text: textBody,
        html: htmlBody,
      })

      res.status(200).json({ success: true })
      return
    } catch (err) {
      console.error('SMTP mail error:', err)
      res.status(502).json({ success: false, error: 'Failed to send message' })
      return
    }
  }

  // 2. Запасной вариант через Resend API (если задан RESEND_API_KEY)
  if (resendKey) {
    try {
      const fromAddress =
        process.env.RESEND_FROM?.trim() || 'Milan Portfolio <onboarding@resend.dev>'
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: email,
          subject: `Portfolio Inquiry — ${safeName}`,
          text: textBody,
          html: htmlBody,
        }),
      })

      if (!mailRes.ok) {
        const errText = await mailRes.text()
        console.error('Resend API error:', mailRes.status, errText)
        res.status(502).json({ success: false, error: 'Failed to send message' })
        return
      }

      res.status(200).json({ success: true })
      return
    } catch (err) {
      console.error('Resend handler error:', err)
      res.status(500).json({ success: false, error: 'Failed to send message' })
      return
    }
  }

  console.error('Missing WEB3FORMS_KEY, SMTP_USER/SMTP_PASS, or RESEND_API_KEY')
  res.status(503).json({
    success: false,
    error: 'Contact service is not configured yet.',
  })
}
