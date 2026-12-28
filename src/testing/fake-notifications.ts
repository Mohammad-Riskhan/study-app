import type * as Notifications from 'expo-notifications';

/**
 * Stands in for expo-notifications in every test (see "jest" in package.json).
 * It keeps scheduled notifications in memory, as the phone would.
 */
export const phone = {
  granted: false,
  canAskAgain: true,
  /** What the student answers when asked. */
  answer: true,
  timesAsked: 0,
  scheduled: new Map<string, Notifications.NotificationRequestInput>(),
  lastResponse: null as unknown,
  tap: (_url: string) => {},
};

export function resetPhone(): void {
  Object.assign(phone, { granted: false, canAskAgain: true, answer: true, timesAsked: 0 });
  phone.scheduled.clear();
  phone.lastResponse = null;
}

export enum SchedulableTriggerInputTypes {
  DATE = 'date',
  WEEKLY = 'weekly',
}
export enum AndroidImportance {
  HIGH = 6,
}
export enum IosAuthorizationStatus {
  PROVISIONAL = 3,
}

const permission = () => ({
  granted: phone.granted,
  canAskAgain: phone.canAskAgain,
  // Android 13 and later report this before the student has been asked.
  status: phone.granted ? 'granted' : 'denied',
});

export const setNotificationHandler = () => {};
export const setNotificationChannelAsync = async () => null;
export const getPermissionsAsync = async () => permission();
export const requestPermissionsAsync = async () => {
  phone.timesAsked += 1;
  phone.granted = phone.answer;
  phone.canAskAgain = false;
  return permission();
};
export const getAllScheduledNotificationsAsync = async () => [...phone.scheduled.values()];
export const cancelScheduledNotificationAsync = async (id: string) => {
  phone.scheduled.delete(id);
};
export const scheduleNotificationAsync = async (
  request: Notifications.NotificationRequestInput
) => {
  phone.scheduled.set(request.identifier!, request);
};
export const getLastNotificationResponse = () => phone.lastResponse;
export const clearLastNotificationResponse = () => {
  phone.lastResponse = null;
};
export const addNotificationResponseReceivedListener = (listener: (event: unknown) => void) => {
  phone.tap = (url) => listener(makeTap(url));
  return { remove: () => {} };
};

export function makeTap(url: string) {
  return { notification: { date: 1, request: { identifier: url, content: { data: { url } } } } };
}
