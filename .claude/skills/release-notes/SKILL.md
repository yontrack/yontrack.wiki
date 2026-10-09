---
name: release-notes
description: Write the wiki release page for a Yontrack version — Release-<version>.md plus its entry in the index — from the issues closed since the previous release. Use when asked to write or draft the release notes for a version.
user-invocable: true
allowed-tools:
  - Bash(gh release list:*)
  - Bash(gh release view:*)
  - Bash(gh issue view:*)
  - Bash(gh api:*)
  - Bash(git status:*)
  - Bash(git diff:*)
---

# /release-notes — Write a release page

Arguments: `$ARGUMENTS` — the version, e.g. `5.2.3`. Ask for it when it is missing.

The version can also name a pre-release of a new major line — `6.0.0-Beta`, `6.0-beta.2`,
`6.0-alpha.1`. That is the **beta mode**: there is one page, `Release-<major>.0.0-Beta.md`, which
is written once and then amended for each pre-release. The steps below say where the beta mode
differs.

The conventions — audience, what earns a place, structure, voice, blockquotes, links, screenshots,
videos, the index, pre-releases of a major — are in `CLAUDE.md` at the root of this checkout. Read
it now unless it is already in context; every step below assumes it.

Run this in the wiki checkout. The product repository is reached through `gh`, never cloned.

---

## Step 1 — Fix the range

The page covers everything between the previous release and the commit being released.

```bash
gh release list -R yontrack/yontrack --limit 10 --json tagName,publishedAt,isPrerelease
```

The **base** is the tag preceding `<version>` in version order — including pre-releases and
withdrawn versions, whose commits still shipped.

The **head** is the tag `<version>` when it already exists, and `main` otherwise: the notes are
normally written *before* the release, on the commit about to be promoted to `GOLD`. Use whatever
commit or build the human named instead, when they named one.

**Beta mode.** Pre-releases are tagged `<major>.0-alpha.<n>` and `<major>.0-beta.<n>`. When
`Release-<major>.0.0-Beta.md` does not exist yet, the base is the last release of the previous
line — `5.5.7` for 6.0, not a `release/5.5` maintenance release cut after the line split — and the
page covers every alpha and beta since. When it exists, this is an amendment: the base is the
pre-release its `## Beta history` names last, and the head is the new beta tag, or `main`.

**The `.0` of a line which had a beta page** — `6.0.0` — takes the same base as the beta page did:
the page replaces the beta page and covers the whole line.

State the base and the head you settled on before going further.

## Step 2 — Collect the sources

```bash
gh api "repos/yontrack/yontrack/compare/<base>...<head>?per_page=250" --jq '{
  count: .total_commits,
  commits: [.commits[].commit.message | split("\n")[0]],
  docs: [.files[].filename | select(startswith("ontrack-docs/docs/content/"))]
}'
```

The compare returns **250 commits and 300 files at most**, silently. When `count` is above 250 —
a `.0`, a beta page — split the range at the intermediate tags (`5.5.7...6.0-alpha.0`,
`6.0-alpha.0...6.0-alpha.1`, …) and concatenate. The files are capped whatever the split, so take
the changed documentation from the trees instead:

```bash
for ref in <base> <head>; do
  gh api "repos/yontrack/yontrack/git/trees/$ref?recursive=1" --jq '.tree[]
    | select(.path | startswith("ontrack-docs/docs/content/")) | "\(.path) \(.sha)"' \
    | sort > tree-$ref.txt
done
comm -13 tree-<base>.txt tree-<head>.txt   # added or changed
```

Such a range holds a hundred issues or more. Read them in parallel, one subagent per theme (the
`initiative:` labels group them well), each returning its rows of the step 3 table and the facts
of its sections — then write the page yourself, in one voice.

* the `#<number>` references in the commit subjects are the **primary source**: those issues are
  written in user terms by construction
* the commit subjects themselves are the **cross-check**, for what landed with no issue behind it
* `docs` names the documentation which changed — the strongest signal that something is
  user-visible. An issue which touched `ontrack-docs/docs/content/` nearly always earns a section

## Step 3 — Account for every change

```bash
gh issue view <number> -R yontrack/yontrack --json number,title,body,labels,state
```

A `#<number>` in a commit subject is sometimes a **pull request** rather than an issue — GitHub
shares one number space. `gh issue view` returns it either way; a `MERGED` state means it is a PR,
and its `Closes #<issue>` line names the issue to read instead.

Read every issue in the range, then produce this table before writing any prose:

| Issue / commit | User-visible? | Where it goes |
|----------------|---------------|---------------|

Every issue and every commit subject from step 2 gets a row, carrying either the section or
sections it feeds — one issue can be worth two, as #1639 was in 5.2.2 — or the reason it is out
(`CLAUDE.md` > *What earns a place*). A change with nowhere to go is a change you have not
understood yet: go back to its issue.

An issue whose milestone is the previous line (`5.5`) may already have shipped in one of its
maintenance releases, before the line split: search the bodies of those releases
(`gh release view <tag> --json body`) for its number, and give it the row "already released in
<version>".

Show the table to the human before step 5. A user-visible change they would rather leave out is
their call, and this table is where they make it.

## Step 4 — Read the neighbours

Read in full the two most recently written releases: the newest `Release-*.md` pages when they
exist, and otherwise the `#### 5.2.2` and `#### 5.2.1` sections of `v5-release-notes.md`.

On a `.0` or a beta page, read the previous `.0` page as well (`Release-5.5.0.md`): it is the model
of a lead listing the themes of a whole line.

This is where the voice comes from, and matching it is most of the job — the page you are about to
write should be indistinguishable from them in voice and structure.

## Step 5 — Write `Release-<version>.md`

One section per row of the table which earns one, in the structure and voice of `CLAUDE.md`.

For each, go back to the issue and answer in the reader's terms: what they used to live with, what
happens now, what they must do to get it (nothing, an option to enable, a configuration change),
and what it costs them. Where the issue is silent, read the documentation the change touched — the
same change, already explained for the same audience.

Close a section with its documentation pointer when the change is documented on
`docs.yontrack.com`. Note, as you go, every change the reader would rather see than read — step 6
gets the pictures.

**Beta mode.** A first writing produces the whole page, with its pre-release lead and its
`## Beta history` (`CLAUDE.md` > _Pre-releases of a major_). An amendment edits the page in place:
it moves the lead to the new pre-release, places each new change in the section where it belongs
— a new one, or an existing one rewritten — and adds a bullet at the top of `## Beta history`
naming what it added or changed. Nothing is ever phrased as "since beta.1" outside that history.

## Step 6 — The screenshots

Screenshots live at the repository root as `<version>-<slug>.png`. On a beta page, `<version>` is
the `.0` — `6.0.0-findings-page.png`, never `6.0.0-Beta-…` — so that the images carry over to
`Release-6.0.0.md` unchanged. Three sources, in this order.

### 1. The product repository

A change which documented itself often added its images under `ontrack-docs/docs/content/`, and
step 2 already listed them. They are the cheapest shots available and a human has reviewed them:

```bash
gh api "repos/yontrack/yontrack/contents/ontrack-docs/docs/content/<path>.png?ref=main" \
  --jq '.content' | base64 -d > <version>-<slug>.png
```

**Look at every one before using it.** The alt text must describe what the picture actually shows,
not what you hoped it would show.

### 2. The demo environment

`https://demo.dev.yontrack.com` runs the release candidate, with a seeded `petclinic` project. It
requires a sign-in, and **an agent never types credentials**: the human signs in once, in a browser
the agent then drives.

The Browser pane (`mcp__Claude_Browser__*`) is for scouting only — its screenshots come back as
images in the conversation, not as files, so they cannot be saved into the wiki. Capture with
**Playwright**, which writes real PNGs:

* the module is in the `npx` cache — `~/.npm/_npx/*/node_modules/playwright` — and the Chromium
  it wants is usually one version ahead of what is installed, so pass `executablePath` explicitly,
  naming a build that exists under
  `~/Library/Caches/ms-playwright/chromium-*/chrome-mac-arm64/Google Chrome for Testing.app`
* launch `chromium.launchPersistentContext(profileDir, {headless: false, …})` with a profile
  directory in the scratchpad, navigate to the demo, then **stop and ask the human to sign in in
  that window**. Poll the page until the Keycloak form is gone, then close the context: the session
  is now in the profile directory
* every later run reuses that profile with `headless: true`, navigates, and calls
  `page.screenshot({ path })`

The mobile UI is reached by **user agent**, not by width, so emulate a phone: an iPhone user agent,
`viewport: {width: 375, height: 812}`, `deviceScaleFactor: 2`, `isMobile: true`, `hasTouch: true`.
A desktop shot wants the default viewport and no user-agent override.

Drive the UI rather than guessing URLs: dump `page.innerText('body')` after each navigation, then
click by text. The account screen also states the running version, which is worth checking against
the version you are writing about.

Changing the demo — starting a deployment so that the deployment screen has something on it — is
fine **once the human has agreed to it**. Undo it afterwards, and say in the hand-over what was
changed and what was left behind.

### 3. A marker

For anything the first two cannot produce, leave a marker on its own line and move on:

```
**[SCREENSHOT: `5.2.3-auto-revoke-option.png` — the _Auto promotion_ form with the new option]**
```

### Videos

Then the videos (`CLAUDE.md` > _Videos_). The releases of `yontrack-videos` say what each video
covers, and the channel's feed gives the YouTube ids:

```bash
gh release list -R yontrack/yontrack-videos --limit 30
gh release view <tag> -R yontrack/yontrack-videos --json name,body
curl -s "https://www.youtube.com/feeds/videos.xml?channel_id=UCghDz13B1D9tDB00GGo51Xg" \
  | grep -oE '<(yt:videoId|title|published)>[^<]+'
```

For each video which shows a section of the page — its most recent release only — download the mp4
into `.videos/` and leave a `[VIDEO:` marker where it goes. A video on a feature which did not
change in this release has no place on the page.

## Step 7 — Add it to the index

At the top of the `## Releases` list in `Home.md`:

```markdown
* [5.2.3](Release-5.2.3)
```

**Beta mode.** A first writing adds `* [6.0.0 Beta](Release-6.0.0-Beta)` there; an amendment
leaves the index alone. **The `.0` after a beta page** deletes `Release-6.0.0-Beta.md` and replaces
its entry with `* [6.0.0](Release-6.0.0)`, in the same change.

## Step 8 — Hand over

Leave the changes **uncommitted and unpushed** — the human reviews, adds the screenshots, then
commits and pushes. Report:

* the base and the head of the range — and, on a beta page, the pre-release it now covers
* the table from step 3, so the human sees what was left out and why
* the screenshots taken, and where each came from
* every `[SCREENSHOT:` marker left behind, with the filename it expects
* every `[VIDEO:` marker left behind, with the mp4 in `.videos/` it names — the human uploads
  each one and swaps the marker for the player URL
* anything changed on the demo environment, and whether it was undone
* every question the issues did not answer and the page glosses over
