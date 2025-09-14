import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prisma'
import { authenticate } from '../../../../../lib/auth/auth'

export async function GET(req: NextRequest) {
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const buyers = await prisma.buyer.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: 'desc' },
  })

  const headers = [
    'fullName', 'email', 'phone', 'city', 'propertyType', 'bhk', 'purpose',
    'budgetMin', 'budgetMax', 'timeline', 'source', 'notes', 'tags', 'status'
  ]

  const rows = buyers.map((buyer: any) => [
    buyer.fullName,
    buyer.email ?? '',
    buyer.phone,
    buyer.city,
    buyer.propertyType,
    buyer.bhk ?? '',
    buyer.purpose,
    buyer.budgetMin?.toString() ?? '',
    buyer.budgetMax?.toString() ?? '',
    buyer.timeline,
    buyer.source,
    buyer.notes ?? '',
    buyer.tags.join(','),
    buyer.status,
  ].map(field => `"${field.replace(/"/g, '""')}"`).join(','))

  const csv = [headers.join(','), ...rows].join('\n')

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="buyers.csv"',
    },
  })
}
