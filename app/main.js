// Stick Story desktop app: runs the HTML game exactly as it is, in its own window (no browser).
// Updates: each push builds a new game; the app downloads just the new index.html (a few MB) and restarts the game.
const { app, BrowserWindow, ipcMain, protocol, net, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {createRollback,digest}=require('./rollback');

const BUILD = require('./build.json').build;
const APPREV = require('./build.json').app || 0;
const FEED = 'https://github.com/TyreeMystic/Stick-Story-Threads-Of-Ink-REMAKE/releases/download/latest/';
const BUNDLED = path.join(__dirname, '..', 'game', 'index.html');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Chromium reads display switches before ready. A missing preference keeps its default.
const noSyncFile = path.join(app.getPath('userData'), 'vsync-off');
const syncAtLaunch = !fs.existsSync(noSyncFile);
if (!syncAtLaunch) {
  app.commandLine.appendSwitch('disable-frame-rate-limit');
  app.commandLine.appendSwitch('disable-gpu-vsync');
}
ipcMain.handle('display:sync', (event, enabled) => {
  if (!win || event.sender !== win.webContents) throw new Error('Unexpected window');
  if (enabled === true) fs.rmSync(noSyncFile, { force: true });
  else if (enabled === false) fs.writeFileSync(noSyncFile, '1');
  return { active: syncAtLaunch, next: !fs.existsSync(noSyncFile) };
});
// one fixed address for the game, so saves (localStorage) stay put after updates
protocol.registerSchemesAsPrivileged([{ scheme: 'stick', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const dlDir = () => path.join(app.getPath('userData'), 'game');
function currentGame() {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(dlDir(), 'version.json'), 'utf8'));
    if (v.build > BUILD && fs.existsSync(path.join(dlDir(), 'index.html'))) return { file: path.join(dlDir(), 'index.html'), build: v.build };
  } catch (e) {}
  return { file: BUNDLED, build: BUILD };
}
const rollback=createRollback({app,ipcMain,dialog:require('electron').dialog,current:currentGame,
 reload:()=>setTimeout(()=>win&&win.loadURL('stick://game/index.html'),400)});
function installed(){return rollback.active()||currentGame();}

let setupRollbackRunning = false;

function applySetupVersionChoice(window) {
  // The installer writes this beside the installed executable, avoiding assumptions about
  // Electron's userData folder name. The renderer snapshots localStorage before switching.
  const requestFile = path.join(path.dirname(app.getPath('exe')), 'setup-rollback-request.txt');
  window.webContents.on('did-finish-load', async () => {
    if (setupRollbackRunning || !fs.existsSync(requestFile)) return;
    setupRollbackRunning = true;
    try {
      const choice = fs.readFileSync(requestFile, 'utf8').trim();
      if (choice !== 'previous' || rollback.active()) return;
      const current = currentGame();
      const previous = rollback.entries().find(entry => entry.build < current.build);
      if (!previous) return;
      const script = `(async () => {
        try {
          if (typeof saveGame === 'function') { try { saveGame(); } catch (_) {} }
          const saves = {};
          for (const key of Object.keys(localStorage)) {
            if (key.startsWith('stickstory')) saves[key] = localStorage.getItem(key);
          }
          return await window.stickApp.rollbackApply(${previous.build}, saves);
        } catch (_) { return false; }
      })()`;
      await window.webContents.executeJavaScript(script, true);
    } catch (_) {
      // Keep setup recovery non-fatal; the current game still opens normally.
    } finally {
      try { fs.unlinkSync(requestFile); } catch (_) {}
      setupRollbackRunning = false;
    }
  });
}

let win;
const discord = require('./discord')();
ipcMain.on('discord:activity', (event, data) => {
  if (win && event.sender === win.webContents && event.senderFrame === win.webContents.mainFrame)
    discord.update(data);
});
app.on('before-quit', discord.clear);
function open() {
  win = new BrowserWindow({
    width: 1280, height: 720, useContentSize: true, backgroundColor: '#000000', title: 'Stick Story: Threads of Ink',
    autoHideMenuBar: true, show: false, icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      additionalArguments: discord.configured ? ['--stick-discord'] : [], preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false }
  });
  win.removeMenu();
  win.webContents.on('did-start-loading', () => {
    if (!win.webContents.isLoadingMainFrame()) return;
    discord.clear();
  });
  win.webContents.on('render-process-gone', discord.clear);
  win.once('ready-to-show', () => win.show());
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  applySetupVersionChoice(win);
  win.loadURL('stick://game/index.html');
}

async function getText(url) {
  const r = await net.fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.text();
}

ipcMain.handle('upd:check', async () => {
  const j = JSON.parse(await getText(FEED + 'version.json'));
  return { build: j.build | 0, current: installed().build, pinned:!!rollback.active() };
});
ipcMain.handle('upd:apply', async () => {
  try {
    if(rollback.active())return false;
    const j = JSON.parse(await getText(FEED + 'version.json'));
    if ((j.build | 0) <= installed().build) return true;
    const html = await getText(FEED + 'index.html');
    if (html.length < 100000 || !html.includes('</html>')) return false;
    if(j.sha256&&digest(Buffer.from(html,'utf8'))!==j.sha256)return false;
    rollback.remember(currentGame());
    fs.mkdirSync(dlDir(), { recursive: true });
    fs.writeFileSync(path.join(dlDir(), 'index.tmp'), html);
    fs.renameSync(path.join(dlDir(), 'index.tmp'), path.join(dlDir(), 'index.html'));
    fs.writeFileSync(path.join(dlDir(), 'version.json'), JSON.stringify({ build: j.build | 0 }));
    setTimeout(() => win && win.loadURL('stick://game/index.html'), 400);
    return true;
  } catch (e) { return false; }
});


// Desktop shortcut with the Stick Story icon (Windows). Made once on first launch; the game can make it again from Settings.
function makeShortcut(force) {
  if (process.platform !== 'win32') return false;
  try {
    const flag = path.join(app.getPath('userData'), 'shortcut.done');
    if (!force && fs.existsSync(flag)) return false;
    // the icon has to be a real file on disk for Windows to show it
    const ico = path.join(app.getPath('userData'), 'StickStory.ico');
    fs.writeFileSync(ico, fs.readFileSync(path.join(__dirname, 'icon.ico')));
    // the portable .exe unpacks itself to a temp folder each run, so point the shortcut at the real file the player clicked
    const target = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    const lnk = path.join(app.getPath('desktop'), 'Stick Story.lnk');
    const ok = shell.writeShortcutLink(lnk, fs.existsSync(lnk) ? 'replace' : 'create', {
      target, cwd: path.dirname(target), icon: ico, iconIndex: 0, description: 'Stick Story: Threads of Ink', appUserModelId: 'com.tyreemystic.stickstory'
    });
    fs.writeFileSync(flag, '1');
    return ok;
  } catch (e) { return false; }
}
ipcMain.handle('app:shortcut', () => makeShortcut(true));

// Full app updates (new icon, bundled music/video, app code): download the new installer or portable .exe and swap it in.
ipcMain.handle('app:check', async () => {
  const j = JSON.parse(await getText(FEED + 'version.json'));
  return { current: APPREV, latest: j.app | 0, portable: !!process.env.PORTABLE_EXECUTABLE_FILE };
});
ipcMain.handle('app:update', async () => {
  try {
    const portable = process.env.PORTABLE_EXECUTABLE_FILE;
    const name = portable ? 'StickStory.exe' : 'StickStory-Setup.exe';
    const r = await net.fetch(FEED + name + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 20e6) return false;
    const tmp = path.join(app.getPath('temp'), 'StickStory-update-' + Date.now() + '.exe');
    fs.writeFileSync(tmp, buf);
    const { spawn } = require('child_process');
    if (portable) {
      // wait for this app to close, copy the new .exe over the old one, start it again
      const bat = path.join(app.getPath('temp'), 'stickstory-update.bat');
      fs.writeFileSync(bat, `@echo off\r\nping 127.0.0.1 -n 3 > nul\r\n:retry\r\ncopy /Y "${tmp}" "${portable}" > nul || (ping 127.0.0.1 -n 2 > nul & goto retry)\r\nstart "" "${portable}"\r\ndel "${tmp}"\r\n`);
      spawn('cmd.exe', ['/c', bat], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    } else {
      spawn(tmp, [], { detached: true, stdio: 'ignore' }).unref();
    }
    setTimeout(() => app.quit(), 600);
    return true;
  } catch (e) { return false; }
});

app.whenReady().then(() => {
  if (process.platform === 'win32') app.setAppUserModelId('com.tyreemystic.stickstory');
  makeShortcut(false);
  protocol.handle('stick', (req) => {
    // the new world music ships next to the game: stick://game/music/<file>
    try {
      const u = new URL(req.url);
      if (u.pathname.startsWith('/music/')) {
        const f = path.join(__dirname, '..', 'music', path.basename(decodeURIComponent(u.pathname)));
        if (fs.existsSync(f)) {
          const buf = fs.readFileSync(f), type = /\.mp4$/i.test(f) ? 'video/mp4' : 'audio/ogg';
          const r = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
          if (r) { // video players ask for pieces of the file
            const a = r[1] ? +r[1] : 0, b = r[2] ? Math.min(+r[2], buf.length - 1) : buf.length - 1;
            return new Response(buf.subarray(a, b + 1), { status: 206, headers: { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${buf.length}`, 'content-length': String(b - a + 1) } });
          }
          return new Response(buf, { headers: { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': String(buf.length) } });
        }
        return new Response('', { status: 404 });
      }
    } catch (e) {}
    const game=installed();
    if(rollback.active()){
      const html=fs.readFileSync(game.file,'utf8');
      const overlay=fs.readFileSync(path.join(__dirname,'rollback_overlay.js'),'utf8');
      return new Response(html.replace('</body>','<script>'+overlay+'</script></body>'),{headers:{'content-type':'text/html; charset=utf-8'}});
    }
    return net.fetch(pathToFileURL(game.file).toString());
  });
  open();
});
app.on('window-all-closed', () => app.quit());
