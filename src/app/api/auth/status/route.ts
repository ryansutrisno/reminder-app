import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  const userId = request.cookies.get('user_id')?.value

  if (!userId) {
    return NextResponse.json({ user: null })
  }

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
      },
    })

    if (!user) {
      const response = NextResponse.json({ user: null })
      response.cookies.delete('user_id')
      return response
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Auth status error:', error)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}