import { Router, type Request, type Response } from 'express'
import { body, validationResult } from 'express-validator'
import rateLimit from 'express-rate-limit'
import nodemailer from 'nodemailer'

export const contactRouter = Router()

const CONTACT_METHODS = [
  'Email',
  'Phone / SMS',
  'WhatsApp',
  'Telegram',
  'Signal',
  'Instagram',
  'Phone',
] as const
type ContactMethod = (typeof CONTACT_METHODS)[number]

// Защита от спама: максимум 5 писем в час с одного IP
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Too many requests, please try again later.' },
})

const validate = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('preferredContact').optional().isIn(CONTACT_METHODS).withMessage('Invalid contact method'),
  body('contactDetail').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
]

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

contactRouter.post('/', limiter, validate, async (req: Request, res: Response) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() })
    return
  }

  const {
    name,
    email,
    message,
    preferredContact = 'Email',
    contactDetail,
  } = req.body as {
    name: string
    email: string
    message: string
    preferredContact?: ContactMethod
    contactDetail?: string
  }

  const via = contactDetail ? `${preferredContact} (${contactDetail})` : preferredContact

  // Создаём транспорт (настройки из .env)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.RECIPIENT_EMAIL,
      replyTo: email,
      subject: `New message from ${name.replace(/[\r\n]+/g, ' ')}`,
      text: `Name: ${name}\nEmail: ${email}\nPreferred contact: ${via}\n\nMessage:\n${message}`,
      html: `
        <h2>New message from your portfolio</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        <p><strong>Preferred contact:</strong> ${escapeHtml(via)}</p>
        <hr />
        <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
      `,
    })

    res.json({ success: true })
  } catch (err) {
    console.error('Mail error:', err)
    res.status(500).json({ error: 'Failed to send message' })
  }
})
