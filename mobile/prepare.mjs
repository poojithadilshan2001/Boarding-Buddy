import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'index.html');
const outputDir = path.join(root, 'mobile-web');
const output = path.join(outputDir, 'index.html');

if (!fs.existsSync(source)) throw new Error('Root index.html was not found.');
fs.mkdirSync(outputDir, { recursive: true });

let html = fs.readFileSync(source, 'utf8');

const reminderPanel = `
<section class="panel" id="nativeReminderPanel">
  <div class="row"><b>Daily dinner reminder</b><span class="status-pill paid">9:00 PM</span></div>
  <p class="muted">A reminder scheduled on this phone. It can appear even when Boarding Buddy is closed.</p>
  <div id="nativeReminderStatus" class="status" aria-live="polite">Checking reminder settings…</div>
  <button class="btn primary" id="nativeReminderButton" style="margin-top:10px" onclick="window.BBNative?.enableReminder()">Enable 9:00 PM reminder</button>
</section>
`;

if (!html.includes('id="nativeReminderPanel"')) {
  const marker = '<section class="panel"><b>Backup & export</b>';
  if (!html.includes(marker)) throw new Error('Could not locate the Settings backup panel.');
  html = html.replace(marker, reminderPanel + '\n' + marker);
}

const oldMagicLink = "db.auth.signInWithOtp({email,options:{emailRedirectTo:'https://poojithadilshan2001.github.io/Boarding-Buddy/'}})";
const newMagicLink = "db.auth.signInWithOtp({email,options:{emailRedirectTo:(window.BBNative?.isNative?'boardingbuddy://auth-callback':'https://poojithadilshan2001.github.io/Boarding-Buddy/')}})";
if (!html.includes(newMagicLink)) {
  if (!html.includes(oldMagicLink)) throw new Error('Could not find the magic-link redirect code.');
  html = html.replace(oldMagicLink, newMagicLink);
}

const oldStartApp = "async function startApp(u){user=u;await loadData();renderAccountAccess();document.getElementById('app').classList.remove('hidden');document.getElementById('bottomNav').classList.remove('hidden');hideStartupScreen()}";
const newStartApp = "async function startApp(u){user=u;await loadData();renderAccountAccess();document.getElementById('app').classList.remove('hidden');document.getElementById('bottomNav').classList.remove('hidden');hideStartupScreen();if(window.BBNative?.isNative)window.BBNative.ensureReminder()}";
if (!html.includes(newStartApp)) {
  if (!html.includes(oldStartApp)) throw new Error('Could not find the app startup function.');
  html = html.replace(oldStartApp, newStartApp);
}

const nativeBridge = `
window.addEventListener('boardingbuddy:authcallback', async (event) => {
  try {
    await ensureSupabaseClient();
    const incoming = new URL(event.detail.url);
    let result;
    const code = incoming.searchParams.get('code');
    if (code) {
      result = await db.auth.exchangeCodeForSession(code);
    } else {
      const params = new URLSearchParams(incoming.hash.replace(/^#/, ''));
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      if (!access_token || !refresh_token) throw new Error('The sign-in link did not contain a valid session.');
      result = await db.auth.setSession({ access_token, refresh_token });
    }
    if (result.error) throw result.error;
    if (result.data?.session?.user) await startApp(result.data.session.user);
  } catch (error) {
    showStartupError(error?.message || 'Could not complete email sign-in. Please open a new sign-in link.');
  }
});
window.addEventListener('boardingbuddy:open-calendar', () => {
  if (typeof tab === 'function') tab('calendar');
});
`;

if (!html.includes("boardingbuddy:authcallback")) {
  const scriptEnd = html.lastIndexOf('</script>');
  if (scriptEnd < 0) throw new Error('Could not locate the main JavaScript block.');
  html = html.slice(0, scriptEnd) + nativeBridge + '\n' + html.slice(scriptEnd);
}

if (!html.includes('src="./native.js"')) {
  const bodyEnd = html.lastIndexOf('</body>');
  if (bodyEnd < 0) throw new Error('Could not locate the document body end.');
  html = html.slice(0, bodyEnd) + '<script type="module" src="./native.js"></script>\n' + html.slice(bodyEnd);
}

fs.writeFileSync(output, html, 'utf8');
fs.copyFileSync(path.join(root, 'mobile/native.js'), path.join(outputDir, 'native.js'));
console.log('Prepared native web bundle with local reminder UI and deep-link auth support.');
