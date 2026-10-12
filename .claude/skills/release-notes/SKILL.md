---
name: release-notes
description: Write the wiki release page for a Yontrack version — Release-<version>.md, or for a pre-release the line's -Alpha or -Beta page, renamed when the stage changes — plus its entry in the index, from the issues closed since the previous release. Use when asked to write or draft the release notes for a version, an alpha or a beta.
user-invocable: true
allowed-tools:
  - Bash(gh release list:*)
  - Bash(gh release view:*)
  - Bash(gh issue view:*)
  - Bash(gh api:*)
  - Bash(git status:*)
  - Bash(git diff:*)
  - Bash(git mv:*)
---

# /release-notes — Write a release page

Arguments: `$ARGUMENTS` — the version, e.g. `5.2.3`. Ask for it when it is missing.

The version can also name a pre-release of a new line — `6.0.0-alpha.3`, `6.0.0-beta.7` — or the
`.0` which follows them, `6.0.0`. That is the **pre-release mode**: the line has one page, which is
written at the first pre-release, amended at each next one, and renamed when the stage changes
(`CLAUDE.md` > _Pre-releases of a major_). The steps below say where the pre-release mode differs.

The conventions — audience, what earns a place, structure, voice, blockquotes, links, screenshots,
videos, the index, pre-releases of a major — are in `CLAUDE.md` at the root of this checkout. Read
it now unless it is already in context; every step below assumes it.

Run this in the wiki checkout. The product repository is reached through `gh`, never cloned.

---

## Step 0 — Work out the stage and the page

The version is semantic: `X.Y.Z`, `X.Y.Z-alpha.N` or `X.Y.Z-beta.N`. A legacy pre-release,
`X.Y-alpha.N` or `X.Y-beta.N` — `6.0-beta.2` — is read as `X.Y.0-alpha.N` or `X.Y.0-beta.N`, its
page being the line's. No legacy version is released any more: the release workflow would look for
`Release-6.0-Beta`, without the `.0`, so say so if asked to write one for a new release. Given a
page name instead, `6.0.0-Beta`, ask which pre-release.

The **page** is the version with the pre-release number removed and the stage capitalised, as the
release workflow names it: `6.0.0-alpha.3` → `Release-6.0.0-Alpha`, `6.0.0-beta.7` →
`Release-6.0.0-Beta`, `6.0.0` → `Release-6.0.0`. Then look at what the wiki already has for the
line, and settle which case this is:

| Case            | The wiki has                         | This run                                                 |
|-----------------|--------------------------------------|----------------------------------------------------------|
| First alpha     | no page for `X.Y.0`                  | writes `Release-X.Y.0-Alpha.md`                          |
| Amended alpha   | `Release-X.Y.0-Alpha.md`             | amends `Release-X.Y.0-Alpha.md`                          |
| First beta      | `Release-X.Y.0-Alpha.md`, no `-Beta` | renames it `Release-X.Y.0-Beta.md`, stubs `-Alpha`       |
| Amended beta    | `Release-X.Y.0-Beta.md`              | amends `Release-X.Y.0-Beta.md`                           |
| GA after a beta | `Release-X.Y.0-Beta.md`              | renames it `Release-X.Y.0.md`, stubs `-Beta`             |

A line with no alpha has its first beta write `Release-X.Y.0-Beta.md` as a first alpha would. A line
with no beta has its GA rename `Release-X.Y.0-Alpha.md` as it would the beta page, and stub
`-Alpha`. A GA whose line had no pre-release is an ordinary release. A page which is a stub — one
`Moved to` line — is not the line's page: follow it.

State the case and the page before going further.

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

**Pre-release mode.** Pre-releases are tagged `X.Y.0-alpha.N` and `X.Y.0-beta.N`, and the older
ones in the legacy `X.Y-alpha.N` and `X.Y-beta.N` — the tags of 6.0 hold both.

* **First alpha** (or a first beta with no alpha before it): the base is the last release of the
  previous line — `5.5.7` for 6.0, not a `release/5.5` maintenance release cut after the line
  split.
* **Amended alpha, first beta, amended beta**: the base is the pre-release the page's
  `## Pre-release history` names last, and the head is the new pre-release's tag, or `main`. The
  first beta is an amendment too: the alpha page is its starting point.
* **GA after a beta**: the base the first pre-release took, since the page covers the whole line.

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
a `.0`, a pre-release page — split the range at the intermediate tags (`5.5.7...6.0-alpha.0`,
`6.0-alpha.0...6.0-alpha.1`, …, `6.0-beta.6...6.0.0-beta.7`) and concatenate. The files are
capped whatever the split, so take the changed documentation from the trees instead:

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

On a `.0` or a pre-release page, read the previous `.0` page as well (`Release-5.5.0.md`): it is the
model of a lead listing the themes of a whole line.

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

**Pre-release mode.** The page is the one step 0 named; nothing is ever phrased as "since beta.1"
outside its `## Pre-release history`. The leads are in `CLAUDE.md` > _Pre-releases of a major_.

* **First alpha** — write `Release-X.Y.0-Alpha.md` whole: `# Release X.Y.0 Alpha`, the alpha lead
  naming `X.Y.0-alpha.N`, the themes of the line, the sections, and a `## Pre-release history` with
  one bullet, `X.Y.0-alpha.N` — the first alpha: every section of this page.
* **Amended alpha** — edit `Release-X.Y.0-Alpha.md` in place: move the lead to the new alpha, place
  each new change in the section where it belongs — a new one, or an existing one rewritten — and
  add a bullet at the top of `## Pre-release history` naming what it added or changed.
* **First beta** — `git mv Release-X.Y.0-Alpha.md Release-X.Y.0-Beta.md`, then write the stub at the
  old name, its whole content one line:

  ```markdown
  Moved to [Release-X.Y.0-Beta](Release-X.Y.0-Beta).
  ```

  Then amend `Release-X.Y.0-Beta.md` as an amended alpha would, with the title
  `# Release X.Y.0 Beta` and the beta lead. The history carries on: the beta's bullet goes on top of
  the alphas'.
* **Amended beta** — edit `Release-X.Y.0-Beta.md` in place, as an amended alpha.
* **GA after a beta** — `git mv Release-X.Y.0-Beta.md Release-X.Y.0.md`, write the stub
  `Moved to [Release-X.Y.0](Release-X.Y.0).` at the old name, and leave the alpha stub as it is.
  Then rewrite `Release-X.Y.0.md` as any `.0`: `# Release X.Y.0`, the usual lead with no
  pre-release warning, the sections it had plus what came after the last pre-release, and no
  `## Pre-release history`.

**Its documentation links** name the latest pre-release the page covers, alphas included —
`https://docs.yontrack.com/yontrack/ref/versions/X.Y.0-alpha.N/content/<path>.html` — and an
amendment moves every link of the page to the new one, those written for earlier pre-releases
included. The legacy pre-releases were published as `versions/X.Y-beta.N/`. The GA moves them all
back to `ref/latest/`.

## Step 6 — The screenshots

Screenshots live at the repository root as `<version>-<slug>.png`. On a pre-release page,
`<version>` is the `.0` — `6.0.0-findings-page.png`, never `6.0.0-Alpha-…` or `6.0.0-beta.7-…` — so
that the images carry over from stage to stage, and to `Release-6.0.0.md`, unchanged. Three
sources, in this order.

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

`https://demo.dev.yontrack.com` runs `main`, with a seeded `petclinic` project. It requires a
sign-in, which only the human does. **Use `/demo-screenshots`**: it checks the saved session, opens a
window for the human to sign in when needed, and captures PNGs straight into the wiki with
Playwright — the Browser pane cannot save its screenshots as files.

The demo runs `main`: for a maintenance release of an older line, check that the screen looks the
same there. Anything saved on the demo needs the human's agreement first, and is undone afterwards
and reported in the hand-over.

### 3. A marker

For anything the first two cannot produce, leave a marker on its own line and move on:

```
**[SCREENSHOT: `5.2.3-auto-revoke-option.png` — the _Auto promotion_ form with the new option]**
```

### Videos

Then the videos (`CLAUDE.md` > _Videos_). The releases of `yontrack-videos` say what each video
covers:

```bash
gh release list -R yontrack/yontrack-videos --limit 30
gh release view <tag> -R yontrack/yontrack-videos --json name,body
```

For each video which shows a section of the page — its most recent release only — download the mp4
into `.videos/` and leave a `[VIDEO:` marker where it goes. A video on a feature which did not
change in this release has no place on the page.

## Step 7 — Add it to the index

At the top of the `## Releases` list in `Home.md`:

```markdown
* [5.2.3](Release-5.2.3)
```

**Pre-release mode.** The index links only the current page, never a stub, and the release
workflow checks for the link `](Release-<page>)`:

* **First alpha** — adds `* [X.Y.0 Alpha](Release-X.Y.0-Alpha)` at the top
* **Amended alpha, amended beta** — leave the index alone
* **First beta** — replaces that entry, in place, with `* [X.Y.0 Beta](Release-X.Y.0-Beta)`
* **GA after a beta** — replaces it, in place, with `* [X.Y.0](Release-X.Y.0)`

A rename, its stub and its index entry are one change: the release workflow reads the wiki as it is
when it runs.

## Step 8 — Hand over

Leave the changes **uncommitted and unpushed** — the human reviews, adds the screenshots, then
commits and pushes. Report:

* the base and the head of the range — and, on a pre-release page, the case from step 0, the
  pre-release the page now covers, and any rename and stub
* the table from step 3, so the human sees what was left out and why
* the screenshots taken, and where each came from
* every `[SCREENSHOT:` marker left behind, with the filename it expects
* every `[VIDEO:` marker left behind, with the mp4 in `.videos/` it names — the human uploads
  each one and swaps the marker for the player URL
* anything changed on the demo environment, and whether it was undone
* every question the issues did not answer and the page glosses over
