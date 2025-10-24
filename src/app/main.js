const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('node:path');
const fs = require('fs');

const args = process.argv;
const urlIndex = args.indexOf('--url');
const urlValue = urlIndex !== -1 ? args[urlIndex + 1] : null;

if (!urlValue) {
    console.error('No URL provided. Use --url <address>');
    process.exit(1);
}

const cookiesFile = path.join(__dirname, 'cookies.json');

async function loadCookies(url) {
    if (!fs.existsSync(cookiesFile)) {
        console.log('No cookies file found.');
        return;
    }

    const allCookies = JSON.parse(fs.readFileSync(cookiesFile, 'utf8') || '{}');
    const siteCookies = allCookies[url];
    if (!siteCookies) {
        console.log('No stored cookies for this URL.');
        return;
    }

    for (const [name, value] of Object.entries(siteCookies)) {
        await session.defaultSession.cookies.set({
            url,
            name,
            value,
            path: '/',
        }).catch(err => console.warn(`Failed to set cookie ${name}: ${err.message}`));
    }

    console.log('Cookies loaded for', url);
}
function saveCookiesToFile(cookies, url) {
    let allCookies = {};
    if (fs.existsSync(cookiesFile)) {
        allCookies = JSON.parse(fs.readFileSync(cookiesFile, 'utf8') || '{}');
    }
    allCookies[url] = cookies; // Save full cookie objects, not just names/values
    fs.writeFileSync(cookiesFile, JSON.stringify(allCookies, null, 2), 'utf8');
}

async function createWindow() {
    const win = new BrowserWindow({ width: 800, height: 600 });
    win.setMenuBarVisibility(false);
    await win.loadURL(urlValue);
}

app.whenReady().then(async () => {
    await loadCookies(urlValue);
    await createWindow();

    app.on('window-all-closed', async () => {
        const cookies = await session.defaultSession.cookies.get({ url: urlValue });
        saveCookiesToFile(cookies, urlValue);
        console.log('Window closed, cookies saved.');
        app.quit();
    });
});
