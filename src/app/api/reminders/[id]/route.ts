import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const userId = request.cookies.get('user_id')?.value
  const reminderId = params.id

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get reminder before deleting to check for Google Calendar event
    const reminder = await db.reminder.findFirst({
      where: { id: reminderId, userId },
    })

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 })
    }

    // Try to delete from Google Calendar if it exists
    if (reminder.googleEventId) {
      try {
        const user = await db.user.findUnique({
          where: { id: userId },
          select: { accessToken: true },
        })

        if (user?.accessToken) {
          await deleteGoogleCalendarEvent({
            eventId: reminder.googleEventId,
            accessToken: user.accessToken,
          })
        }
      } catch (syncError) {
        console.error('Failed to delete from Google Calendar:', syncError)
        // Don't fail the request if sync fails
      }
    }

    // Delete from local database
    await db.reminder.delete({
      where: { id: reminderId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting reminder:', error)
    return NextResponse.json({ error: 'Failed to delete reminder' }, { status: 500 })
  }
}

async function deleteGoogleCalendarEvent({
  eventId,
  accessToken,
}: {
  eventId: string
  accessToken: string
}) {
  try {
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    )

    return response.ok
  } catch (error) {
    console.error('Error deleting Google Calendar event:', error)
    return false
  }
}