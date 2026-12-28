import {useEffect, useRef} from 'react';
import {Language, ReadingReminders} from '../types';
import {getLocalDateString} from '../lib/dates';

export type NotificationSupportStatus = 'supported' | 'unsupported';
export type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export function getNotificationPermission(): PermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestReminderPermission(): Promise<PermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const res = await Notification.requestPermission();
    return res;
  } catch {
    return 'denied';
  }
}

/**
 * Schedules gentle local browser notifications while the tab is open.
 * Never claims background push delivery without a service worker push server.
 */
export function useReminders(reminders: ReadingReminders, language: Language) {
  const lastFiredRef = useRef<string>('');

  useEffect(() => {
    if (!reminders.enabled) return;
    if (getNotificationPermission() !== 'granted') return;

    const check = () => {
      const now = new Date();
      const day = now.getDay();
      if (!reminders.days.includes(day)) return;
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const stamp = `${getLocalDateString(now)}_${currentHHMM}`;

      if (currentHHMM === reminders.time && lastFiredRef.current !== stamp) {
        lastFiredRef.current = stamp;
        try {
          new Notification('bookhaven.', {
            body:
              language === 'id'
                ? 'Waktunya membaca sejenak hari ini.'
                : 'A quiet moment awaits for reading today.',
            icon: '/pwa-192x192.png',
          });
        } catch {
          // Notification constructor may be restricted in some environments
        }
      }
    };

    check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [reminders, language]);
}
