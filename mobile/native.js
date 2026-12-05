import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

const isNative = Capacitor.isNativePlatform();
const REMINDER_ID = 2100;
const CHANNEL_ID = 'dinner-reminders';
let reminderWork = null;

function setReminderStatus(message, enabled = false) {
  const status = document.getElementById('nativeReminderStatus');
  const button = document.getElementById('nativeReminderButton');
  if (status) status.textContent = message;
  if (button) button.textContent = enabled ? 'Reminder enabled · 9:00 PM' : 'Enable 9:00 PM reminder';
}

function forwardAuthUrl(url) {
  if (!url || !url.startsWith('boardingbuddy://auth-callback')) return;
  window.dispatchEvent(new CustomEvent('boardingbuddy:authcallback', { detail: { url } }));
}

async function hasScheduledReminder() {
  const pending = await LocalNotifications.getPending();
  return (pending.notifications || []).some((item) => item.id === REMINDER_ID);
}

async function enableReminder() {
  if (!isNative) return { ok: false, reason: 'not-native' };
  if (reminderWork) return reminderWork;

  reminderWork = (async () => {
    try {
      let permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') {
        permission = await LocalNotifications.requestPermissions();
      }
      if (permission.display !== 'granted') {
        setReminderStatus('Notifications are blocked. Allow notifications for Boarding Buddy in Android Settings.');
        return { ok: false, reason: 'notification-permission' };
      }

      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Dinner reminders',
        description: 'Daily reminder to update dinner received in Boarding Buddy',
        importance: 4,
        visibility: 1,
        vibration: true
      });

      const exact = await LocalNotifications.checkExactNotificationSetting();
      if (exact.exact_alarm !== 'granted') {
        setReminderStatus('Allow “Alarms & reminders” when Android opens the settings screen.');
        await LocalNotifications.changeExactNotificationSetting();
      }

      const verified = await LocalNotifications.checkExactNotificationSetting();
      if (verified.exact_alarm !== 'granted') {
        setReminderStatus('To receive the reminder at exactly 9:00 PM, allow Boarding Buddy under Android Settings → Alarms & reminders.');
        return { ok: false, reason: 'exact-alarm-permission' };
      }

      await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
      const result = await LocalNotifications.schedule({
        notifications: [{
          id: REMINDER_ID,
          title: 'Boarding Buddy · Dinner reminder',
          body: 'Dinner ගත්තද? අද Dinner record එක update කරන්න අමතක කරන්න එපා.',
          channelId: CHANNEL_ID,
          schedule: {
            on: { hour: 21, minute: 0 },
            allowWhileIdle: true
          },
          isExactNotification: true,
          isExactMandatory: true,
          autoCancel: true
        }]
      });

      if (result.warning) {
        setReminderStatus('Android could not confirm exact timing. Check Alarms & reminders permission in Settings.');
        return { ok: false, reason: 'inexact-warning' };
      }
      setReminderStatus('Your phone will remind you every day at 9:00 PM, even when the app is closed.', true);
      return { ok: true };
    } catch (error) {
      console.error('Boarding Buddy reminder setup failed:', error);
      setReminderStatus(error?.message || 'Could not schedule the reminder. Check Android notification settings and try again.');
      return { ok: false, reason: 'schedule-error' };
    } finally {
      reminderWork = null;
    }
  })();

  return reminderWork;
}

async function ensureReminder() {
  if (!isNative) return { ok: false, reason: 'not-native' };
  try {
    const permission = await LocalNotifications.checkPermissions();
    if (permission.display !== 'granted') {
      if (permission.display === 'prompt' || permission.display === 'prompt-with-rationale') {
        return await enableReminder();
      }
      setReminderStatus('Notifications are disabled. Tap below to enable them in Android Settings.');
      return { ok: false, reason: 'notification-permission' };
    }

    if (await hasScheduledReminder()) {
      setReminderStatus('Your phone will remind you every day at 9:00 PM, even when the app is closed.', true);
      return { ok: true };
    }
    return await enableReminder();
  } catch (error) {
    console.error('Boarding Buddy reminder check failed:', error);
    setReminderStatus('Could not check reminder settings. Tap below to try again.');
    return { ok: false, reason: 'check-error' };
  }
}

async function setSystemBarsTheme(theme = 'light') {
  if (!isNative) return;
  try {
    // The header stays dark green in both app themes, so status icons stay light.
    await SystemBars.setStyle({
      style: SystemBarsStyle.Dark,
      bar: SystemBarType.StatusBar
    });
    // The bottom navigation surface follows the selected theme.
    await SystemBars.setStyle({
      style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
      bar: SystemBarType.NavigationBar
    });
  } catch (error) {
    console.warn('Could not update Android system bar appearance:', error);
  }
}

window.BBNative = {
  isNative,
  ensureReminder,
  enableReminder,
  setSystemBarsTheme
};

setSystemBarsTheme(document.documentElement.dataset.theme || 'light');

if (isNative) {
  await App.addListener('appUrlOpen', ({ url }) => forwardAuthUrl(url));
  await App.addListener('appStateChange', async ({ isActive }) => {
    if (isActive) await ensureReminder();
  });
  await LocalNotifications.addListener('localNotificationActionPerformed', () => {
    window.dispatchEvent(new Event('boardingbuddy:open-calendar'));
  });

  try {
    const launch = await App.getLaunchUrl();
    if (launch?.url) forwardAuthUrl(launch.url);
  } catch (error) {
    console.warn('Could not read app launch URL:', error);
  }
}
