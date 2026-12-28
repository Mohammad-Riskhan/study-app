import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Linking } from 'react-native';

import { fingerprintOf } from '@/services/reminders';
import { toMinutes } from '@/services/timetable';
import type { NotificationPermission, Reminder } from '@/types';

const CHANNEL_ID = 'reminders';

// Without this, Android hides notifications while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getPermission(): Promise<NotificationPermission> {
  return toPermission(await Notifications.getPermissionsAsync());
}

/** Shows the phone's own permission question. */
export async function requestPermission(): Promise<NotificationPermission> {
  // Android 13 and later only ask once a channel exists.
  await prepareChannel();
  return toPermission(await Notifications.requestPermissionsAsync());
}

export async function openPhoneSettings(): Promise<void> {
  await Linking.openSettings();
}

export async function listScheduled(): Promise<{ id: string; fingerprint: unknown }[]> {
  const requests = await Notifications.getAllScheduledNotificationsAsync();
  return requests.map(({ identifier, content }) => ({
    id: identifier,
    fingerprint: content.data?.fingerprint,
  }));
}

export async function cancelReminder(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function scheduleReminder(reminder: Reminder): Promise<void> {
  await prepareChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: reminder.id,
    content: {
      title: reminder.title,
      body: reminder.body,
      data: { url: reminder.url, fingerprint: fingerprintOf(reminder) },
      sound: true,
    },
    trigger: toTrigger(reminder.when),
  });
}

/** Calls `open` with a reminder's url when it is tapped, including the tap that opened the app. */
export function onReminderTap(open: (url: string) => void): () => void {
  let handled: string | null = null;
  const handle = ({ notification }: Notifications.NotificationResponse) => {
    // The tap that opened the app can be reported twice.
    const tap = `${notification.request.identifier} ${notification.date}`;
    if (tap === handled) return;
    handled = tap;
    Notifications.clearLastNotificationResponse();
    const url = notification.request.content.data?.url;
    if (typeof url === 'string') open(url);
  };

  const first = Notifications.getLastNotificationResponse();
  if (first) handle(first);
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}

async function prepareChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Reminders',
    importance: AndroidImportance.HIGH,
  });
}

function toTrigger(when: Reminder['when']): Notifications.SchedulableNotificationTriggerInput {
  if ('at' in when) {
    return {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      channelId: CHANNEL_ID,
      date: new Date(when.at),
    };
  }
  const minutes = toMinutes(when.time);
  return {
    type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
    channelId: CHANNEL_ID,
    weekday: when.dayOfWeek + 1, // Expo counts 1 to 7 from Sunday; the app counts 0 to 6
    hour: Math.floor(minutes / 60),
    minute: minutes % 60,
  };
}

/**
 * Goes by `canAskAgain`, not `status`: Android 13 and later report "denied"
 * even before the student has been asked.
 */
function toPermission(
  response: Notifications.NotificationPermissionsStatus
): NotificationPermission {
  const isProvisional = response.ios?.status === IosAuthorizationStatus.PROVISIONAL;
  if (response.granted || isProvisional) return 'granted';
  return response.canAskAgain ? 'can_ask' : 'blocked';
}
