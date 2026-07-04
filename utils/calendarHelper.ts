import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

export async function requestCalendarPermissions() {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status === 'granted') {
    if (Platform.OS === 'ios') {
      const { status: reminderStatus } = await Calendar.requestRemindersPermissionsAsync();
      return reminderStatus === 'granted';
    }
    return true;
  }
  return false;
}

async function getDefaultCalendarSource() {
  const defaultCalendar = await Calendar.getDefaultCalendarAsync();
  return defaultCalendar.source;
}

export async function createCalendarEvent(task: { title: string; date: string; time?: string; description?: string }) {
  try {
    const hasPermission = await requestCalendarPermissions();
    if (!hasPermission) return;

    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    let defaultCalendarId = calendars.find((cal) => cal.isPrimary)?.id;

    if (!defaultCalendarId) {
       if (Platform.OS === 'ios') {
        const defaultCalendar = await Calendar.getDefaultCalendarAsync();
        defaultCalendarId = defaultCalendar.id;
      } else {
        // On Android, just pick the first one if no primary
        defaultCalendarId = calendars[0]?.id;
      }
    }

    if (!defaultCalendarId) {
      console.warn('No calendar found');
      return;
    }

    // Parse date and time
    // task.date is YYYY-MM-DD
    // task.time is like "10:00 AM" or just string. simple parse
    
    let startDate = new Date(task.date);
    if (task.time) {
        // Very basic time parsing for "10:00 AM" format if that's what we have
        // Assuming time is somewhat standard or we just default to start of day
        const timeParts = task.time.match(/(\d+):(\d+)\s*(AM|PM)?/i);
        if (timeParts) {
            let hours = parseInt(timeParts[1]);
            const minutes = parseInt(timeParts[2]);
            const ampm = timeParts[3]?.toUpperCase();
            
            if (ampm === 'PM' && hours < 12) hours += 12;
            if (ampm === 'AM' && hours === 12) hours = 0;
            
            startDate.setHours(hours, minutes, 0);
        } else {
             // Default to 9 AM if time parsing fails but time exists
             startDate.setHours(9, 0, 0);
        }
    } else {
        startDate.setHours(9, 0, 0);
    }
    
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 1);

    await Calendar.createEventAsync(defaultCalendarId, {
      title: task.title,
      startDate: startDate,
      endDate: endDate,
      timeZone: 'Default',
      notes: task.description,
      alarms: [{ relativeOffset: -15 }], // 15 min before
    });

  } catch (e) {
    console.warn('Error creating calendar event:', e);
  }
}
