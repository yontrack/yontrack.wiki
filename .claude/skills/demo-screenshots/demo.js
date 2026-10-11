// Shared by signin.js and shot.js: finds Playwright and its Chromium, and opens the browser on the
// profile holding the human's demo session.

const fs = require('fs')
const os = require('os')
const path = require('path')

const DEMO = process.env.YONTRACK_DEMO_URL || 'https://demo.dev.yontrack.com'

// Outside the checkout, so that the session survives sessions and worktrees
const PROFILE = process.env.YONTRACK_DEMO_PROFILE ||
    path.join(os.homedir(), 'Library', 'Caches', 'yontrack-demo', 'profile')

const ls = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir) : []

// Playwright is not installed in the wiki: take it from the npx cache
function playwright() {
    const npx = path.join(os.homedir(), '.npm', '_npx')
    for (const entry of ls(npx)) {
        const candidate = path.join(npx, entry, 'node_modules', 'playwright')
        if (fs.existsSync(candidate)) return require(candidate)
    }
    throw new Error(`No Playwright under ${npx}: run "npx playwright --version" once to fetch it`)
}

// The Chromium Playwright wants is often one build ahead of the installed ones: take the newest
function chromiumExecutable() {
    const cache = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
    const builds = ls(cache)
        .filter(name => name.startsWith('chromium-'))
        .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    for (const build of builds) {
        const exe = path.join(cache, build, 'chrome-mac-arm64', 'Google Chrome for Testing.app',
            'Contents', 'MacOS', 'Google Chrome for Testing')
        if (fs.existsSync(exe)) return exe
    }
    throw new Error(`No Chromium under ${cache}: run "npx playwright install chromium"`)
}

const DESKTOP = {viewport: {width: 1600, height: 1000}}

const MOBILE = {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 ' +
        '(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    viewport: {width: 375, height: 812},
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
}

async function open({headless, mobile = false}) {
    fs.mkdirSync(PROFILE, {recursive: true})
    const ctx = await playwright().chromium.launchPersistentContext(PROFILE, {
        headless,
        executablePath: chromiumExecutable(),
        ...(mobile ? MOBILE : DESKTOP),
    })
    const page = ctx.pages()[0] || await ctx.newPage()
    return {ctx, page}
}

// The session of the demo's web app: {} when signed out, a user when signed in
async function signedIn(page) {
    const response = await page.request.get(DEMO + '/api/auth/session')
    if (!response.ok()) return false
    const session = await response.json().catch(() => ({}))
    return !!session.user
}

module.exports = {DEMO, PROFILE, open, signedIn}
