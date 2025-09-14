import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    // For demo: create user if doesn't exist, or fetch
    let user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      user = await prisma.user.create({ data: { email, password: '' } })
    }

    // Create JWT token signed with user id and email
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET!, {
      expiresIn: '7d',
    })

    return NextResponse.json({ token })
  } catch (e) {
    return NextResponse.json({ error: 'Login failed' }, { status: 400 })
  }
}
