import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prisma'
import { buyerSafeSchema } from '../../../../../lib/validation'
import { authenticate } from '../../../../../lib/auth/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = params

  const buyer = await prisma.buyer.findUnique({ where: { id } })
  if (!buyer || buyer.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found or access denied' }, { status: 404 })
  }

  return NextResponse.json(buyer)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = params
  const json = await req.json()
  const parsed = buyerSafeSchema.safeParse(json)

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.format() }, { status: 422 })
  }

  const buyer = await prisma.buyer.findUnique({ where: { id } })
  if (!buyer || buyer.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found or access denied' }, { status: 404 })
  }

  // Concurrency check
  if (json.updatedAt && json.updatedAt !== buyer.updatedAt.toISOString()) {
    return NextResponse.json({ error: 'Record changed, please refresh' }, { status: 409 })
  }

  const updated = await prisma.buyer.update({
    where: { id },
    data: parsed.data,
  })

  await prisma.buyerHistory.create({
    data: {
      buyerId: id,
      changedBy: user.id,
      changedAt: new Date(),
      diff: {}, // Calculate diff here if you want
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = params

  const buyer = await prisma.buyer.findUnique({ where: { id } })
  if (!buyer || buyer.ownerId !== user.id) {
    return NextResponse.json({ error: 'Not found or access denied' }, { status: 404 })
  }

  await prisma.buyer.delete({ where: { id } })

  return NextResponse.json({ message: 'Deleted' })
}
