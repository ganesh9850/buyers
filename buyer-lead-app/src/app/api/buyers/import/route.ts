import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prisma'
import { buyerSafeSchema } from '../../../../../lib/validation'
import { authenticate } from '../../../../../lib/auth/auth'
import Papa from 'papaparse'

export async function POST(req: NextRequest) {
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const text = await req.text()
  const parsed = Papa.parse(text, { header: true })

  if (parsed.errors.length > 0) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 })
  }

  // Limit rows to 200
  const rows = parsed.data.slice(0, 200)

  const errors = []
  const validRows = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] as Record<string, any>
    // Transform CSV field names to your schema keys, and enum mapping e.g.:
    try {
      const formatted = {
        fullName: row.fullName,
        email: row.email || undefined,
        phone: row.phone,
        city: row.city as any,
        propertyType: row.propertyType as any,
        bhk: row.bhk ? row.bhk as any : undefined,
        purpose: row.purpose as any,
        budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
        budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
        timeline: row.timeline as any,
        source: row.source as any,
        notes: row.notes || undefined,
        tags: row.tags ? row.tags.split(',').map((t:string) => t.trim()) : [],
        status: row.status ? row.status as any : 'New',
      }
      const validation = buyerSafeSchema.safeParse(formatted)
      if (!validation.success) {
        errors.push({ row: i + 1, error: validation.error.issues.map(e => e.message).join(', ') })
      } else {
        validRows.push(validation.data)
      }
    } catch (err) {
      errors.push({ row: i + 1, error: 'Parsing error' })
    }
  }

  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 422 })
  }

  // Transactional insert
  try {
    await prisma.$transaction(
      validRows.map(row =>
        prisma.buyer.create({ data: { ...row, ownerId: user.id } })
      )
    )
    return NextResponse.json({ inserted: validRows.length })
  } catch {
    return NextResponse.json({ error: 'Database insert failed' }, { status: 500 })
  }
}
