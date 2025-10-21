import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const userId = request.cookies.get('user_id')?.value
  const reminderId = params.id

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get current reminder
    const currentReminder = await db.reminder.findFirst({
      where: { id: reminderId, userId },
    })

    if (!currentReminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 })
    }

    // Toggle completed status
    const updatedReminder = await db.reminder.update({
      where: { id: reminderId },
      data: { completed: !currentReminder.completed },
    })

    // Try to update Google Calendar event if it exists
    if (currentReminder.googleEventId) {
      try {
        const user = await db.user.findUnique({
          where: { id: userId },
          select: { accessToken: true },
        })

        if (user?.accessToken) {
          await updateGoogleCalendarEvent({
            eventId: currentReminder.googleEventId,
            completed: !currentReminder.completed,
            accessToken: user.accessToken,
          })
        }
      } catch (syncError) {
        console.error('Failed to update Google Calendar event:', syncError)
        // Don't fail the request if sync fails
      }
    }

    return NextResponse.json({ reminder: updatedReminder })
  } catch (error) {
    console.error('Error toggling reminder:', error)
    return NextResponse.json({ error: 'Failed to update reminder' }, { status: 500 })
  }
}

async function updateGoogleCalendarEvent({
  eventId,
  completed,
  accessToken,
}: {
  eventId: string
  completed: boolean
  accessToken: string
}) {
  try {
    const event = {
      summary: completed ? '✅ COMPLETED' : undefined, // Update title if completed
      // You could add more logic here for status updates
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    )

    return response.ok
  } catch (error) {
    console.error('Error updating Google Calendar event:', error)
    return false
  }
}