// node shot.js <capture.js> [--mobile] [--visible]
//
// Opens the demo with the saved session, headless, and runs the capture script, a module exporting
//
//   module.exports = async ({page, demo, go, text, shot}) => { … }
//
// go(path)             navigates to DEMO + path and waits for the network to settle
// text()               the visible text of the page, to find what to click next
// shot(file, target)   writes a PNG: the viewport, or target = a locator, or {clip: {x, y, width, height}}
//
// Exits with 3 when the session has expired: run signin.js again.

const path = require('path')
const {DEMO, open, signedIn} = require('./demo')

const [script] = process.argv.slice(2).filter(arg => !arg.startsWith('--'))
if (!script) {
    console.error('Usage: node shot.js <capture.js> [--mobile] [--visible]')
    process.exit(2)
}

;(async () => {
    const {ctx, page} = await open({
        headless: !process.argv.includes('--visible'),
        mobile: process.argv.includes('--mobile'),
    })
    try {
        if (!(await signedIn(page))) {
            console.error('The demo session has expired: run signin.js and ask the human to sign in')
            process.exitCode = 3
            return
        }
        await page.goto(DEMO, {waitUntil: 'networkidle'})
        const go = async (p) => {
            await page.goto(DEMO + p, {waitUntil: 'networkidle'})
        }
        const text = () => page.innerText('body')
        const shot = async (file, target) => {
            // A tooltip left by the last click would be in the picture
            await page.mouse.move(0, 0)
            await page.waitForTimeout(500)
            if (!target) await page.screenshot({path: file})
            else if (target.clip) await page.screenshot({path: file, clip: target.clip})
            else await target.screenshot({path: file})
            console.log(`Wrote ${file}`)
        }
        await require(path.resolve(script))({page, demo: DEMO, go, text, shot})
    } finally {
        await ctx.close()
    }
})().catch(error => {
    console.error(error)
    process.exit(1)
})
