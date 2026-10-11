// node signin.js [--check]
//
// --check: says whether the saved session still works, headless. Exit 0 if signed in, 3 if not.
// Otherwise: opens a visible window on the demo, waits for the human to sign in, waits a few more
// seconds so that they see it worked, and closes the window. The session stays in the profile.

const {DEMO, PROFILE, open, signedIn} = require('./demo')

const check = process.argv.includes('--check')

;(async () => {
    const {ctx, page} = await open({headless: check})
    if (await signedIn(page)) {
        console.log(`Signed in already (profile ${PROFILE})`)
        await ctx.close()
        return
    }
    if (check) {
        console.log('Not signed in: run signin.js without --check, and ask the human to sign in')
        await ctx.close()
        process.exit(3)
    }
    await page.goto(DEMO, {waitUntil: 'networkidle'})
    console.log('Waiting for the human to sign in, for 20 minutes at most…')
    for (let i = 0; i < 600; i++) {
        await page.waitForTimeout(2000)
        if (await signedIn(page)) {
            await page.waitForLoadState('networkidle').catch(() => {})
            console.log(`Signed in: ${page.url()}`)
            // Says it in the window too, so that it does not close out of the blue
            await page.evaluate(() => {
                const notice = document.createElement('div')
                notice.textContent = 'Signed in, and saved. This window closes in a few seconds.'
                notice.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99999;padding:16px;' +
                    'background:#237804;color:#fff;font:600 16px sans-serif;text-align:center'
                document.body.appendChild(notice)
            }).catch(() => {})
            await page.waitForTimeout(5000)
            await ctx.close()
            return
        }
    }
    console.log('Gave up waiting for the sign-in')
    await ctx.close()
    process.exit(3)
})()
