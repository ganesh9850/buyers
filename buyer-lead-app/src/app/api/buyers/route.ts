// import { NextRequest, NextResponse } from 'next/server'
// import { PrismaClient } from '@prisma/client'
// import { buyerSafeSchema } from '../../../../lib/validation'
// import jwt from 'jsonwebtoken'
// import { authenticate } from '../../../../lib/auth'

// const prisma = new PrismaClient()

// export async function POST(req: NextRequest) {
//   try {
//     const token = req.headers.get('authorization')?.split(' ')[1]
//     if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

//     const user = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; email: string }
//     if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

//     const json = await req.json()
//     const parsed = buyerSafeSchema.safeParse(json)

//     if (!parsed.success) {
//       return NextResponse.json({ errors: parsed.error.format() }, { status: 422 })
//     }

//     // Create buyer with ownerId
//     const buyer = await prisma.buyer.create({
//       data: {
//         ...parsed.data,
//         ownerId: user.id,
//         status: parsed.data.status ?? 'New',
//       },
//     })

//     // Record history entry
//     await prisma.buyerHistory.create({
//       data: {
//         buyerId: buyer.id,
//         changedBy: user.id,
//         diff: JSON.stringify({}), // initial create, no diff
//       },
//     })

//     return NextResponse.json(buyer)
//   } catch (error) {
//     return NextResponse.json({ error: 'Failed to create buyer' }, { status: 500 })
//   }
// }
// export async function POST(req: NextRequest) {
//     const user = authenticate(req)
//     if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  
//     try {
//       const json = await req.json()
//       const parsed = buyerSafeSchema.safeParse(json)
  
//       if (!parsed.success) {
//         return NextResponse.json({ errors: parsed.error.format() }, { status: 422 })
//       }
  
//       const buyer = await prisma.buyer.create({
//         data: {
//           ...parsed.data,
//           ownerId: user.id,
//           status: parsed.data.status ?? 'New',
//         },
//       })
  
//       await prisma.buyerHistory.create({
//         data: {
//           buyerId: buyer.id,
//           changedBy: user.id,
//           changedAt: new Date(),
//           diff: {}, // initial create, no diff
//         },
//       })
  
//       return NextResponse.json(buyer)
//     } catch {
//       return NextResponse.json({ error: 'Failed to create buyer' }, { status: 500 })
//     }
//   }
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { buyerSafeSchema } from '../../../../lib/validation'
import { authenticate } from '../../../../lib/auth/auth'
import { rateLimiter } from '../../../../lib/rateLimit'
export async function POST(req: NextRequest) {
    const limitResponse = rateLimiter(req)
    if (limitResponse) return limitResponse
    // Continue with your API logic
  const user = authenticate(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const json = await req.json()
    const parsed = buyerSafeSchema.safeParse(json)

    if (!parsed.success) {
      return NextResponse.json({ errors: parsed.error.format() }, { status: 422 })
    }

    const buyer = await prisma.buyer.create({
      data: {
        ...parsed.data,
        ownerId: user.id,
        status: parsed.data.status ?? 'New',
      },
    })

    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: user.id,
        changedAt: new Date(),
        diff: {}, // initial create, no diff
      },
    })

    return NextResponse.json(buyer)
  } catch {
    return NextResponse.json({ error: 'Failed to create buyer' }, { status: 500 })
  }
}
export async function GET(req: NextRequest) {
    const user = authenticate(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  
    try {
      const url = new URL(req.url)
      const page = parseInt(url.searchParams.get('page') || '1')
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10')
      const search = url.searchParams.get('search') || ''
      const city = url.searchParams.get('city') || undefined
      const propertyType = url.searchParams.get('propertyType') || undefined
      const status = url.searchParams.get('status') || undefined
      const timeline = url.searchParams.get('timeline') || undefined
  
      const where: any = {
        ownerId: user.id,
      }
  
      if (search) {
        where.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
          { email: { contains: search, mode: 'insensitive' } },
        ]
      }
  
      if (city) {
        where.city = city
      }
  
      if (propertyType) {
        where.propertyType = propertyType
      }
  
      if (status) {
        where.status = status
      }
  
      if (timeline) {
        where.timeline = timeline
      }
  
      const [buyers, total] = await prisma.$transaction([
        prisma.buyer.findMany({
          where,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { updatedAt: 'desc' },
        }),
        prisma.buyer.count({ where }),
      ])
  
      return NextResponse.json({
        buyers,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      })
    } catch {
      return NextResponse.json({ error: 'Failed to fetch buyers' }, { status: 500 })
    }
  }
 