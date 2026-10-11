---
name: demo-screenshots
description: Take screenshots of the Yontrack demo environment (demo.dev.yontrack.com) as PNG files, after the human has signed in once in a browser window. Use when a wiki page needs a screenshot of the running product, or when asked to connect to the demo.
user-invocable: true
allowed-tools:
  - Bash(node .claude/skills/demo-screenshots/signin.js:*)
  - Bash(node .claude/skills/demo-screenshots/shot.js:*)
---

# /demo-screenshots — Screenshots of the demo environment

`https://demo.dev.yontrack.com` runs the latest build of `main`, with a seeded `petclinic` project
and a _Yontrack demo_ dashboard. It requires a Keycloak sign-in, and **an agent never types
credentials**: the human signs in once, in a window the agent opens, and the session is kept in a
browser profile at `~/Library/Caches/yontrack-demo/profile`, which every later run reuses, across
sessions and worktrees, until it expires.

The scripts are in this directory. Run them from the root of the checkout. They find Playwright in
the `npx` cache and the newest Chromium Playwright installed, by themselves.

The Browser pane (`mcp__Claude_Browser__*`) cannot do this job: its screenshots come back as images
in the conversation, never as files.

## 1. Make sure of the session

```bash
node .claude/skills/demo-screenshots/signin.js --check
```

Exit `0`: signed in, go to step 2. Exit `3`: run it without `--check`, **in the background**, and
tell the human, in these words or close to them:

> A browser window has opened on the demo: sign in there. Once you are signed in, it says so at the
> bottom of the page and closes by itself a few seconds later — the session is saved.

```bash
node .claude/skills/demo-screenshots/signin.js
```

Wait for it to finish. It prints `Signed in: <url>` and exits `0`, or gives up after 20 minutes
and exits `3`. Signed in is read from the session of the web app, `/api/auth/session`, which is
`{}` until the human has gone through both the _Sign in with Yontrack_ page and Keycloak.

## 2. Write a capture script

A capture script is a module in the scratchpad, never in the wiki:

```js
module.exports = async ({page, go, text, shot}) => {
    await page.getByText('Dashboard', {exact: true}).last().click()
    await page.getByText('Yontrack demo', {exact: true}).click()
    const table = page.locator('[data-testid=last-builds-for-branch]')
    await table.getByText('Created on').first().waitFor({timeout: 60000})
    const card = page.locator('.react-grid-item').filter({has: table})
    await shot('/abs/path/to/wiki/5.5.8-last-builds-for-branch-widget.png', card)
}
```

* `go(path)` navigates to the demo plus `path`; `text()` returns the visible text of the page
* `shot(file, target)` writes a PNG of the viewport, of a locator, or of `{clip: {x, y, width, height}}`.
  It moves the mouse out of the way first, so that no tooltip is left over from the last click
* the desktop viewport is 1600×1000; the page is signed in and on the home page when the script starts

**Drive the UI rather than guessing URLs.** Print `await text()` after each step and click by text.
Write the PNG straight to the root of the wiki, under its final name `<version>-<slug>.png`.

## 3. Run it

```bash
node .claude/skills/demo-screenshots/shot.js <capture.js>
```

* `--mobile` emulates an iPhone. The mobile UI is chosen by **user agent**, not by width, so a
  narrow desktop window is not the mobile UI
* `--visible` shows the window, to see what goes wrong
* exit `3`: the session has expired, back to step 1

## 4. Look at every picture

Read each PNG before using it, and retake it until it is right. The alt text describes what the
picture actually shows. What went wrong before:

* **still loading.** A widget loads its content after the page, and `networkidle` does not wait for
  it. Wait for a text the loaded content has (`Created on` for a build), never for `tbody tr`: an
  Ant Design table has a hidden measure row which matches it at once
* **empty space.** A widget is as high as its layout, not its content: clip from the top of the
  card to the bottom of its table, with the boxes of both (`locator.boundingBox()`)
* **a tooltip** over a button: `shot` moves the mouse away, a raw `page.screenshot` does not
* **too much page.** Clip to what the section is about: one widget, one form, one row of a table

## Changing the demo

Looking, opening a form and cancelling it, or entering the edit mode of a dashboard and leaving with
_Cancel changes_, changes nothing. Anything which is saved — a deployment started so that a screen
has something on it, a dashboard saved, a validation run — needs **the human's agreement first**.
Undo it afterwards, and say in the hand-over what was changed and what was left behind.

## Version

The demo runs `main`. When the screenshot is for a maintenance release of an older line, check that
the screen looks the same there, and say so in the hand-over. The account screen states the running
version.
