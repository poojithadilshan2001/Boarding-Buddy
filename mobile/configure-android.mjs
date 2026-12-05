import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.join(process.cwd(), 'android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) throw new Error('AndroidManifest.xml not found after adding Capacitor Android.');
let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM'
];
for (const permission of permissions) {
  const tag = `<uses-permission android:name="${permission}" />`;
  if (!manifest.includes(permission)) {
    const appTag = manifest.indexOf('<application');
    if (appTag < 0) throw new Error('Could not find the application tag in AndroidManifest.xml.');
    manifest = manifest.slice(0, appTag) + '    ' + tag + '\n    ' + manifest.slice(appTag);
  }
}

const deepLinkFilter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="boardingbuddy" android:host="auth-callback" />
            </intent-filter>`;
if (!manifest.includes('android:scheme="boardingbuddy"')) {
  const activityEnd = manifest.indexOf('</activity>');
  if (activityEnd < 0) throw new Error('Could not find the MainActivity closing tag.');
  manifest = manifest.slice(0, activityEnd) + deepLinkFilter + '\n        ' + manifest.slice(activityEnd);
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Configured Android notification permissions and Boarding Buddy auth deep link.');
