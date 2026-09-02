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

The conventions — audience, what earns a place, structure, voice, blockquotes, links, screenshots,
the index — are in `CLAUDE.md` at the root of this checkout. Read it now unless it is already in
context; every step below assumes it.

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

State the base and the head you settled on before going further.

## Step 2 — Collect the sources

```bash
gh api "repos/yontrack/yontrack/compare/<base>...<head>" --jq '{
  commits: [.commits[].commit.message | split("\n")[0]],
  docs: [.files[].filename | select(startswith("ontrack-docs/docs/content/"))]
}'
```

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

Show the table to the human before step 5. A user-visible change they would rather leave out is
their call, and this table is where they make it.

## Step 4 — Read the neighbours

Read in full the two most recently written releases: the newest `Release-*.md` pages when they
exist, and otherwise the `#### 5.2.2` and `#### 5.2.1` sections of `v5-release-notes.md`.

This is where the voice comes from, and matching it is most of the job — the page you are about to
write should be indistinguishable from them in voice and structure.

## Step 5 — Write `Release-<version>.md`

One section per row of the table which earns one, in the structure and voice of `CLAUDE.md`.

For each, go back to the issue and answer in the reader's terms: what they used to live with, what
happens now, what they must do to get it (nothing, an option to enable, a configuration change),
and what it costs them. Where the issue is silent, read the documentation the change touched — the
same change, already explained for the same audience.

Close a section with its documentation pointer when the change is documented on
`docs.yontrack.com`. Leave a `[SCREENSHOT: …]` marker wherever the change is something the reader
would rather see than read.

## Step 6 — Add it to the index

At the top of the `## Releases` list in `Home.md`:

```markdown
* [5.2.3](Release-5.2.3)
```

## Step 7 — Hand over

Leave the changes **uncommitted and unpushed** — the human reviews, adds the screenshots, then
commits and pushes. Report:

* the base and the head of the range
* the table from step 3, so the human sees what was left out and why
* every `[SCREENSHOT:` marker, with the filename it expects
* every question the issues did not answer and the page glosses over
