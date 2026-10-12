# Yontrack wiki

This checkout is the GitHub wiki of `yontrack/yontrack`, published at
<https://github.com/yontrack/yontrack/wiki>. It holds the **release notes** and the long-form pages
they link to, written for the people who run Yontrack.

The reference documentation is a different thing and lives elsewhere: `docs.yontrack.com`, built
from `ontrack-docs/` in the product repository. The wiki says **what changed and why it matters**;
the reference documentation says **how it works**. Link to it rather than restate it.

A wiki is a bare repository with one branch and no pull requests: pages are edited here and pushed
to `master`. **A human reviews every page before it is pushed** — an agent writes, reports, and
stops.

## Pages

* `Home.md` — the index. Every release page is reachable from it.
* `Release-<version>.md` — one release. The current convention, for every release after 5.2.2.
* `Release-<X.Y.0>-Alpha.md`, then `Release-<X.Y.0>-Beta.md` — the pre-releases of a new line, on
  one page renamed from stage to stage until its `.0` is out; the stage it left behind keeps a
  stub. See _Pre-releases of a major_ below.
* `v5-release-notes.md`, `v4-release-notes.md` — the archive: every release up to and including
  5.2.2, one page per major line. Frozen; a new release never appends to them.
* `v5-changes.md`, `v5-migration.md`, `v5-authentication-changes.md`,
  `v5-feature-ci-ingestion.md` — long-form pages a release page links to.
* `<version>-<slug>.png` — screenshots, at the repository root.

Wiki links use the page name without its extension: `[V5 migration](v5-migration)`.

## Release notes

`/release-notes <version>` writes one. These are the conventions it follows, and the conventions to
hold it to when reviewing what it wrote.

### Audience

Someone who runs Yontrack and is deciding whether to upgrade, or has just upgraded and wants to
know what they got. They know the model — projects, branches, builds, promotions, validations,
auto-versioning — and they have never seen the code. Write the outside of the change: what they
can now do, and what they have to react to.

### What earns a place

Anything a user can observe from the outside:

* a new feature, or a new option on an existing one
* a behaviour which changed
* a bug they could hit, described by the behaviour which is now correct
* a new or changed surface they drive Yontrack through — GraphQL, the CI config, casc, the CLI,
  events, metrics, notifications
* documentation which newly covers something, when the gap was worth mentioning

Everything else is invisible from the outside and stays out: refactorings, test changes, dependency
bumps, CI and build changes, internal renames, and performance work with no effect a user would
notice.

A change under `ontrack-docs/docs/content/` is the strongest available signal that something **is**
user-visible — treat it as one.

### Page structure

```markdown
# Release 5.2.3

Lead: one or two sentences on what the release is about. On a `.0`, a bullet list of the themes of
the whole line, the way `### 5.2` does in the archive.

## Section title

Prose.

## Section title

Prose.
```

* one `##` section per change worth a paragraph, most significant first, features before fixes
* the section title names the outcome, not the issue: "Faster changelog page", "Exact matches
  first in the build search", "The auto promotion form shows its validations and promotions again"
* several small items which belong together become one `##` section with a bullet list —
  "Dashboards, layouts and charts" in 5.2.1 is the model
* a `## Documentation` section, when there is one, comes last

### Voice

Sober and factual, in British spelling ("behaviour", "colour"). No exclamation marks, and no
adjectives selling the change — the change is described, and the reader decides.

A change is told as **used to → now**: the old behaviour in the past tense, then the new one
in the present. It is the pattern of every section in 5.2.1 and 5.2.2, and it fits a feature as
well as a fix, because it starts from what the reader was living with.

> The changelog page used to wait for its issues before displaying anything […]. The page and its
> commits are now displayed straight away, while the issues keep loading in their own cell.

Address the reader as _you_. Italics are written with underscores, as every page here does, and
carry the UI labels — `_Auto promotion_`, the `_Dashboard_` menu > `_Export as YAML_`. Everything
the reader types or configures goes in backticks: identifiers, GraphQL fields, config keys, metric
names, URL paths, statuses. Configuration goes in a fenced `yaml` block, short enough to read in one
glance. Wrap lines at 100 characters.

### Blockquotes

A `>` blockquote does exactly two jobs.

**The documentation pointer** which closes a section:

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html).

**A caution the reader would regret missing** — a consequence of enabling something, a one-off
effect of the upgrade, a version to avoid:

> Revoking a promotion **deletes** it, but does not undo its effects […].

> The search indexes are reset and repopulated once, in the background, at the first startup of
> 5.2.1. No action is required, but the searches may be incomplete while this runs.

> **Do not use 5.2.0**: the changelog page was unusable in this version, which has been withdrawn.
> Use 5.2.1 instead.

A withdrawn version's warning belongs in the lead of the page, before the first section. Ordinary
emphasis is written as prose.

### Links

Reference documentation: `https://docs.yontrack.com/yontrack/ref/latest/content/<path>.html`, where
`<path>` is the page's path under `ontrack-docs/docs/content/` with `.md` swapped for `.html`, plus
the section anchor when a section is what you mean. So
`ontrack-docs/docs/content/configuration/ci-config.md` is
`https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html`.

Issues: `[#1634](https://github.com/yontrack/yontrack/issues/1634)`, at the start of the item. Link
the issue in a bullet-list item, where the reader may want the detail; a prose section carries its
own explanation and needs no link.

### Screenshots

`<version>-<slug>.png` at the repository root, the slug lowercase and hyphenated and naming what is
shown: `5.1.10-vrs-icon-before.png`, `5.0.7-branch-deps-tables-filter.png`. Referenced as
`![Alt text](5.1.10-vrs-icon-before.png)`.

An agent takes its own where it can — from the images the product repository already publishes
under `ontrack-docs/`, or from the demo environment once a human has signed it in. The procedure is
in the _The screenshots_ step of `/release-notes`. Where it cannot, it leaves a marker on its own
line and moves on:

```
**[SCREENSHOT: `5.2.3-auto-revoke-option.png` — the _Auto promotion_ form with the new option]**
```

The human takes any remaining shot during review. **A page is never pushed while a `[SCREENSHOT:`
marker remains**: either the image is added, or the marker is deleted.

### Videos

Short videos of the main features are made in the `yontrack/yontrack-videos` repository and attached
as mp4s to its releases. That repository is **private**: never link its release assets from the
wiki.

A video plays **in the page**: the mp4 is uploaded to GitHub, which hosts it under
`https://github.com/user-attachments/assets/<uuid>` and draws a player for that URL when it stands
alone on its line, with a blank line before and after it:

```markdown
https://github.com/user-attachments/assets/<uuid>
```

No link to YouTube is added.

**Only a human can upload.** An agent downloads the mp4s into `.videos/` at the root of the
checkout, which git ignores, and leaves a marker where each video goes:

```bash
gh release download <tag> -R yontrack/yontrack-videos --pattern '*.mp4' --dir .videos
```

```
**[VIDEO: `.videos/audit-trail.mp4` — Yontrack Audit Trail]**
```

The human then:

1. opens <https://github.com/yontrack/yontrack/issues/new>, titled after the release — "Videos of
   the 6.0 release notes"
2. drags the mp4s from `.videos/` into its description, and waits for every
   `[Uploading <file>…]` placeholder to become a `https://github.com/user-attachments/assets/…` URL
3. checks which URL is which in the _Preview_ tab, **submits the issue**, and closes it
4. replaces each marker with its URL

> An upload is private to its uploader until the issue holding it is submitted: from a draft never
> submitted, the URL plays for the uploader and answers 404 to every reader of the wiki. Check a URL
> signed out — `curl -sI <url>` must not answer 404 — before pushing the page.

A video presenting the release as a whole goes in the lead; a video on one feature goes right after
the first paragraph of that feature's section. One video per section at most, and only where it
shows what the section is about. The most recent release of a video is the one to use.

**A page is never pushed while a `[VIDEO:` marker remains**, as for screenshots.

### The index

`Home.md` lists the release pages under `## Releases`, most recent first. A new release page is
added there in the same change which creates it.

## Pre-releases of a major

A new line is released as pre-releases before its `.0`: alphas, then betas, each a GitHub
pre-release, then the `.0` itself. The versions are semantic — `6.0.0-alpha.<n>`, then
`6.0.0-beta.<n>`, then `6.0.0` — and they have **one page between them**, which moves through the
stages rather than one page per pre-release.

> The pre-releases up to `6.0-beta.6` were tagged in a legacy format, `<X.Y>-alpha.<n>` and
> `<X.Y>-beta.<n>`. They keep their tags, their documentation and their bullets in the history as
> published: `6.0-beta.6` is the same stage as `6.0.0-beta.7`, which follows it, and a legacy
> version is read as its semantic one — `6.0-alpha.1` as `6.0.0-alpha.1`. Every version written
> from now on is in the semantic format.

### The page of each stage

The page is named from the version, with the pre-release number removed and the stage capitalised —
the name the release workflow checks before granting `GOLD`, and links from the GitHub release:

| Version         | Page                   | Index entry                               |
|-----------------|------------------------|-------------------------------------------|
| `6.0.0-alpha.3` | `Release-6.0.0-Alpha`  | `* [6.0.0 Alpha](Release-6.0.0-Alpha)`    |
| `6.0.0-beta.7`  | `Release-6.0.0-Beta`   | `* [6.0.0 Beta](Release-6.0.0-Beta)`      |
| `6.0.0`         | `Release-6.0.0`        | `* [6.0.0](Release-6.0.0)`                |

The page goes through them in this order, `-Alpha` standing for `Release-6.0.0-Alpha` and `-Beta`
for `Release-6.0.0-Beta`:

| When            | The page                                       | Its lead               | Its history       |
|-----------------|------------------------------------------------|------------------------|-------------------|
| First alpha     | created as `-Alpha`                            | the alpha warning      | created           |
| Next alphas     | amended                                        | names the new alpha    | a bullet added    |
| First beta      | renamed `-Beta`, a stub left at `-Alpha`       | the beta warning       | a bullet added    |
| Next betas      | amended                                        | names the new beta     | a bullet added    |
| The `.0`        | renamed `Release-6.0.0`, stub left at `-Beta`  | any `.0` lead          | removed           |

A line with no alpha starts at its first beta, and the page is created as `Release-6.0.0-Beta`; a
line with no beta renames `-Alpha` straight to `Release-6.0.0` at the `.0`.

### What the page keeps from stage to stage

* **It is cumulative.** The page covers everything from the last release of the previous line
  (5.5.7 for 6.0) to the latest pre-release, alphas included. A reader coming from 5.5 reads one
  page, not a stack of them.
* **It is amended, not appended to.** Each new pre-release folds its changes into the page: a new
  section where the change is new, a rewritten section where it changes something an earlier
  pre-release introduced. The page describes the latest pre-release, never "in beta.1 … then in
  beta.2".
* **Its lead names the latest pre-release it covers**, and warns that this is a pre-release:

  > 6.0 is in alpha: this page covers it up to `6.0.0-alpha.3`, and changes with each pre-release
  > until 6.0.0. Do not run an alpha in production.

  > 6.0 is in beta: this page covers it up to `6.0.0-beta.7`, and changes with each beta until
  > 6.0.0. Do not run a beta in production.

* **It closes on a `## Pre-release history`** section, the one place where the pre-releases are told
  apart: a bullet per pre-release, alphas and betas alike, most recent first, naming the sections it
  added or changed. This is how a tester sees what the last pre-release brought, and how the next
  amendment finds its starting point. The history carries on across the rename to the beta page.
* **Its documentation links name the latest pre-release.** `ref/latest/` is the last release of the
  previous line, where the new pages do not exist. The documentation of every pre-release, alphas
  included, is published at
  `https://docs.yontrack.com/yontrack/ref/versions/<version>/content/<path>.html` —
  `versions/6.0.0-alpha.3/`, `versions/6.0.0-beta.7/` — so every link of the page names the latest
  pre-release it covers, and each amendment moves them all to the new one. The `.0` page goes back
  to `ref/latest/`. The legacy pre-releases were published under their legacy version,
  `versions/6.0-beta.6/`, and the legacy alphas not at all.

### Renaming the page

A stage change renames the page in one change — one commit — with three edits in it:

* **The page is renamed** with `git mv`, and its title, lead and history follow the new stage:
  `# Release 6.0.0 Beta`, the beta lead, a bullet for the new beta. On the `.0`, the page is
  written as any `.0` over the whole line — the pre-release page is its starting draft: its sections
  move over, its pre-release lead and its `## Pre-release history` are dropped, and what came after
  the last pre-release is added.
* **A stub takes the old name.** Earlier GitHub releases and Slack messages link it, and a GitHub
  wiki has no redirects. The whole content of the stub is one line:

  ```markdown
  Moved to [Release-6.0.0-Beta](Release-6.0.0-Beta).
  ```

  A stub points to the page which replaced it, and is then left alone: at the `.0`,
  `Release-6.0.0-Alpha` still points to `Release-6.0.0-Beta`, whose own stub points to
  `Release-6.0.0`.
* **The index links only the current page.** Its entry stays at the top of `## Releases` and
  follows the rename: `* [6.0.0 Alpha](Release-6.0.0-Alpha)`, then
  `* [6.0.0 Beta](Release-6.0.0-Beta)`, then `* [6.0.0](Release-6.0.0)`. A stub is never listed.
  The release workflow requires the link, written as `](Release-<page>)`.

Maintenance releases of the previous line (`release/5.5`, 5.5.8 and on) go on as usual, each with
its own `Release-<version>.md`, while the pre-release page lives.
