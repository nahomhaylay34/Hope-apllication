import Constants from 'expo-constants';
import { Platform } from 'react-native';
// NOTE: don't statically import `expo-notifications` here because on Expo Go
// Android (SDK53+) its native push functionality is removed and importing
// the module can immediately surface a runtime error/warning. We'll require
// it lazily when it's safe.
// Using Notifications' permission APIs directly

// Detect Expo Go on Android (SDK53+ removed notifications support in Expo Go).
const isExpoGoOnAndroid = Platform.OS === 'android' && Constants.appOwnership === 'expo';

// Lazy load notifications only when safe
let Notifications: any = null;
if (isExpoGoOnAndroid) {
  console.log('[expoNotificationHelper] running in Expo Go on Android — notification APIs are no-op');
} else {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Notifications = require('expo-notifications');
    // Configure handler for foreground behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      } as any),
    });
  } catch (e) {
    console.warn('[expoNotificationHelper] failed to load expo-notifications', e);
    Notifications = null;
  }
}

// Simple in-memory dedupe map to avoid scheduling identical notifications multiple times
const scheduledKeys = new Set<string>();

export async function requestPermissionsAsync() {
  try {
    if (isExpoGoOnAndroid || !Notifications) {
      console.log('[expoNotificationHelper] requestPermissionsAsync: running in Expo Go Android or notifications not available -> returning false');
      return false;
    }
    const current = await Notifications.getPermissionsAsync();
    let finalStatus = current.status;
    if (current.status !== 'granted') {
      const asked = await Notifications.requestPermissionsAsync();
      finalStatus = asked.status;
    }
    const granted = finalStatus === 'granted';
    if (granted && Platform.OS === 'android' && typeof Notifications.setNotificationChannelAsync === 'function') {
      await Notifications.setNotificationChannelAsync('task-reminders', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance?.HIGH ?? 4,
      });
    }
    console.log('[expoNotificationHelper] permission granted:', granted);
    return granted;
  } catch (e) {
    console.warn('[expoNotificationHelper] permission request failed', e);
    return false;
  }
}

export async function sendImmediateNotification(title: string, body: string) {
  try {
    if (isExpoGoOnAndroid || !Notifications) {
      console.log('[expoNotificationHelper] sendImmediateNotification: no-op (Expo Go Android or notifications missing)');
      return null;
    }
    const key = `immediate:${title}:${body}`;
    if (scheduledKeys.has(key)) {
      console.log('[expoNotificationHelper] skipping duplicate immediate notification', key);
      return null;
    }
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null,
    });
    scheduledKeys.add(key);
    console.log('[expoNotificationHelper] sent immediate notification id:', id);
    return id;
  } catch (e) {
    console.warn('[expoNotificationHelper] sendImmediateNotification failed', e);
    return null;
  }
}

export async function scheduleNotificationAt(date: Date, title: string, body: string) {
  try {
    if (isExpoGoOnAndroid || !Notifications) {
      console.log('[expoNotificationHelper] scheduleNotificationAt: no-op (Expo Go Android or notifications missing)');
      return null;
    }
    const trigger: any = date;
    const key = `at:${date.getTime()}:${title}:${body}`;
    if (scheduledKeys.has(key)) {
      console.log('[expoNotificationHelper] skipping duplicate scheduled notification', key);
      return null;
    }
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger,
    });
    scheduledKeys.add(key);
    console.log('[expoNotificationHelper] scheduled notification id:', id, 'for', date);
    return id;
  } catch (e) {
    console.warn('[expoNotificationHelper] scheduleNotificationAt failed', e);
    return null;
  }
}

export async function scheduleDailySummary(hour = 8, minute = 0, title = 'Daily Tasks', body = '') {
  try {
    if (isExpoGoOnAndroid || !Notifications) {
      console.log('[expoNotificationHelper] scheduleDailySummary: no-op (Expo Go Android or notifications missing)');
      return null;
    }
    const now = new Date();
    const next = new Date();
    next.setHours(hour, minute, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    const trigger = { hour, minute, repeats: true } as any;
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger,
    });
    const key = `daily:${hour}:${minute}:${title}:${body}`;
    scheduledKeys.add(key);
    console.log('[expoNotificationHelper] scheduled daily summary id:', id, 'at', hour + ':' + minute);
    return id;
  } catch (e) {
    console.warn('[expoNotificationHelper] scheduleDailySummary failed', e);
  }
}

export async function cancelAllNotifications() {
  try {
    if (isExpoGoOnAndroid || !Notifications) {
      console.log('[expoNotificationHelper] cancelAllNotifications: no-op (Expo Go Android or notifications missing)');
      scheduledKeys.clear();
      return;
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    // clear in-memory dedupe map
    scheduledKeys.clear();
  } catch (e) {
    console.warn('[expoNotificationHelper] cancelAllNotifications failed', e);
  }
}

function parseTaskDateTime(dateStr: string, timeStr?: string): Date | null {
  try {
    if (!dateStr) return null;
    // Parse YYYY-MM-DD to local date
    const parts = dateStr.split('-');
    if (parts.length !== 3) return null;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    
    const d = new Date(year, month, day); // Local midnight
    if (isNaN(d.getTime())) return null;

    // Set time
    if (timeStr) {
      // Try 12-hour format first: 10:30 AM
      let match = timeStr.match(/(\d+)(?::(\d+))?\s*(AM|PM)?/i);
      
      // If no AM/PM, it might be 24-hour: 14:30
      if (match && !match[3]) {
         // It matched (\d+):(\d+), treat as 24h if reasonable
         const h = parseInt(match[1], 10);
         const m = match[2] ? parseInt(match[2], 10) : 0;
         d.setHours(h, m, 0, 0);
      } else if (match) {
        // Standard 12-hour logic
        let h = parseInt(match[1], 10);
        const m = match[2] ? parseInt(match[2], 10) : 0;
        const meridium = match[3];

        if (meridium) {
          if (meridium.toUpperCase() === 'PM' && h < 12) h += 12;
          if (meridium.toUpperCase() === 'AM' && h === 12) h = 0;
        }
        d.setHours(h, m, 0, 0);
      } else {
        // Fallback or default
        d.setHours(9, 0, 0, 0);
      }
    } else {
      // default to 9 AM if no time
      d.setHours(9, 0, 0, 0);
    }
    return d;
  } catch (e) {
    return null;
  }
}

export async function rescheduleAllNotifications(tasks: any[]) {
  try {
    if (isExpoGoOnAndroid || !Notifications) return;
    const granted = await requestPermissionsAsync();
    if (!granted) return;

    // 1. Cancel all
    await Notifications.cancelAllScheduledNotificationsAsync();
    scheduledKeys.clear();

    // 2. Filter active tasks
    const activeTasks = tasks.filter(t => !t.done);
    const now = Date.now();

    for (const task of activeTasks) {
      const date = parseTaskDateTime(task.date, task.time);
      if (!date) continue;

      const timestamp = date.getTime();
      const androidPriority =
        Platform.OS === 'android' && Notifications.AndroidNotificationPriority
          ? Notifications.AndroidNotificationPriority.HIGH
          : undefined;

      // Schedule at exact time
      if (timestamp > now) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Task Due',
            body: `It's time for: ${task.title}`,
            channelId: 'task-reminders',
            ...(androidPriority != null ? { priority: androidPriority } : null),
            sound: 'default',
          },
          trigger: date,
        });
        console.log('[expoNotificationHelper] scheduled exact for', date, task.title);

        // Schedule 15 mins before (if time allows)
        const fifteenBefore = timestamp - 15 * 60 * 1000;
        if (fifteenBefore > now) {
           await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Upcoming Task',
              body: `In 15 mins: ${task.title}`,
              channelId: 'task-reminders',
              ...(androidPriority != null ? { priority: androidPriority } : null),
              sound: 'default',
            },
            trigger: new Date(fifteenBefore),
          });
          console.log('[expoNotificationHelper] scheduled 15m before for', new Date(fifteenBefore), task.title);
        }
      }
    }
  } catch (e) {
    console.warn('[expoNotificationHelper] rescheduleAllNotifications failed', e);
  }
}
