import { z } from 'zod'

export const buyerSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
  city: z.enum(['Chandigarh','Mohali','Zirakpur','Panchkula','Other']),
  propertyType: z.enum(['Apartment','Villa','Plot','Office','Retail']),
  bhk: z.union([
      z.enum(['One','Two','Three','Four','Studio']),
      z.undefined()
    ]).optional(),
  purpose: z.enum(['Buy','Rent']),
  budgetMin: z.number().int().optional(),
  budgetMax: z.number().int().optional(),
  timeline: z.enum(['ZeroToThreeM', 'ThreeToSixM', 'GreaterThanSixM', 'Exploring']),
  source: z.enum(['Website','Referral','WalkIn','Call','Other']),
  status: z.enum(['New','Qualified','Contacted','Visited','Negotiation','Converted','Dropped']).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
})

// Custom refinement for budget
export const buyerSafeSchema = buyerSchema.superRefine((data, ctx) => {
  if (data.budgetMin && data.budgetMax !== undefined && data.budgetMax < data.budgetMin) {
    ctx.addIssue({
      code: 'custom',
      message: 'budgetMax must be greater than or equal to budgetMin',
      path: ['budgetMax'],
    })
  }
  if (['Apartment','Villa'].includes(data.propertyType) && !data.bhk) {
    ctx.addIssue({
      code: 'custom',
      message: 'bhk is required for Apartment or Villa',
      path: ['bhk'],
    })
  }
})
