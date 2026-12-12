import { z } from 'zod'

export const emailSchema = z
  .string()
  .trim()
  .min(3, 'Enter your email')
  .max(254, 'Email is too long')
  .email('Enter a valid email address')
  .transform((v) => v.toLowerCase())

const passwordBase = z
  .string()
  .min(12, 'Use at least 12 characters')
  .max(128, 'Use at most 128 characters')
  .regex(/[a-zA-Z]/, 'Include at least one letter')
  .regex(/[0-9]/, 'Include at least one number')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password').max(128),
  remember: z.boolean().optional().default(false),
})

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
  email: emailSchema,
  password: passwordBase,
  acceptTerms: z.literal(true, { message: 'Accept the terms to continue' }),
})

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'This reset link is invalid'),
  password: passwordBase,
})

export const verifyEmailSchema = z.object({
  token: z.string().min(20, 'This verification link is invalid'),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: emailSchema,
  company: z.string().trim().max(120).optional().or(z.literal('')),
  topic: z.enum(['general', 'demo', 'pricing', 'support', 'security']).default('general'),
  message: z.string().trim().min(10, 'Tell us a little more').max(2000, 'Message is too long'),
  website: z.string().max(0).optional().or(z.literal('')), // honeypot
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type ContactInput = z.infer<typeof contactSchema>

export function passwordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)) score++
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
  return { score: Math.min(score, 4) as 0 | 1 | 2 | 3 | 4, label: labels[Math.min(score, 4)] }
}
