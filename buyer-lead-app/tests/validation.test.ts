import { buyerSafeSchema } from '../lib/validation'

describe('Buyer Validation', () => {
  it('rejects when budgetMax is less than budgetMin', () => {
    const data = {
      fullName: 'Test User',
      phone: '1234567890',
      city: 'Chandigarh',
      propertyType: 'Plot',
      purpose: 'Buy',
      timeline: 'Exploring',
      source: 'Website',
      budgetMin: 500000,
      budgetMax: 300000,
      status: 'New',
    }
    const result = buyerSafeSchema.safeParse(data)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.format().budgetMax?._errors).toContain('budgetMax must be greater than or equal to budgetMin')
    }
  })

  it('accepts correct budgets', () => {
    const data = {
      fullName: 'Test User',
      phone: '1234567890',
      city: 'Chandigarh',
      propertyType: 'Plot',
      purpose: 'Buy',
      timeline: 'Exploring',
      source: 'Website',
      budgetMin: 300000,
      budgetMax: 500000,
      status: 'New',
    }
    const result = buyerSafeSchema.safeParse(data)
    expect(result.success).toBe(true)
  })
})
