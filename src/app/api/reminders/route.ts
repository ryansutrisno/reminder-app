import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  const userId = request.cookies.get('user_id')?.value

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const reminders = await db.reminder.findMany({
      where: { userId },
      orderBy: [
        { completed: 'asc' },
        { date: 'asc' },
        { time: 'asc' },
      ],
    })

    return NextResponse.json({ reminders })
  } catch (error) {
    console.error('Error fetching reminders:', error)
    return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const userId = request.cookies.get('user_id')?.value

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { title, description, date, time } = body

    if (!title || !date || !time) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const reminder = await db.reminder.create({
      data: {
        title,
        description,
        date,
        time,
        userId,
      },
    })

    // Try to sync with Google Calendar
    try {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { accessToken: true },
      })

      if (user?.accessToken) {
        const googleEventId = await createGoogleCalendarEvent({
          title,
          description,
          date,
          time,
          accessToken: user.accessToken,
        })

        if (googleEventId) {
          await db.reminder.update({
            where: { id: reminder.id },
            data: { googleEventId },
          })
          reminder.googleEventId = googleEventId
        }
      }
    } catch (syncError) {
      console.error('Failed to sync with Google Calendar:', syncError)
      // Don't fail the request if sync fails
    }

    return NextResponse.json({ reminder })
  } catch (error) {
    console.error('Error creating reminder:', error)
    return NextResponse.json({ error: 'Failed to create reminder' }, { status: 500 })
  }
}

async function createGoogleCalendarEvent({
  title,
  description,
  date,
  time,
  accessToken,
}: {
  title: string
  description?: string
  date: string
  time: string
  accessToken: string
}) {
  try {
    // Combine date and time to create ISO datetime
    const startDateTime = new Date(`${date}T${time}`)
    const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000) // Add 1 hour

    const event = {
      summary: title,
      description: description || '',
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'Asia/Jakarta',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'Asia/Jakarta',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 1 day before
          { method: 'popup', minutes: 30 }, // 30 minutes before
        ],
      },
    }

    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    })

    if (response.ok) {
      const eventData = await response.json()
      return eventData.id
    }

    return null
  } catch (error) {
    console.error('Error creating Google Calendar event:', error)
    return null
  }
}