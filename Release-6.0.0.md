# Release 6.0.0

6.0 is the first release of the 6 line. It answers four questions about a delivery from the record
Yontrack already keeps — how exposed a release is, whether the record can be trusted, what agents
did, and how a group of products delivers — and it takes out what the 5 line had deprecated.

https://github.com/user-attachments/assets/cc034514-6ba3-46d0-a9e4-5d17756993a0

* **security findings** are read from your scanners' reports and followed finding by finding,
  branch by branch and across all the projects, with how long each one stayed exposed
* every build keeps a signed, hash-chained **audit trail**, and validation runs carry their
  **evidence** files
* **coding agents** get their own accounts, sign their own actions, and are held to the same gates
  as everybody else; commits and builds written with an agent are marked
* a **delivery scorecard** reads every project every day, and **estates** set targets for groups of
  projects
* search runs on **Postgres**, from a ⌘K command palette, and Elasticsearch is no longer needed
* with the Helm chart, the upgrades within the 6 line run **without downtime**, and several backends
  can run side by side for **high availability**
* the features deprecated in the 5 line are **removed**, and the platform moves to JDK 25 and
  Spring Boot 4

> **This release needs attention on upgrade.** Read [Upgrading from 5.x](#upgrading-from-5x) and
> [Removed in 6.0](#removed-in-60) before upgrading: indicators, the delivery-metrics extension and
> pure-Git support are gone with their data, deprecated GraphQL fields and CasC keys are removed,
> and the [GitHub workflow `id` input](#github-workflows-no-longer-receive-the-id-input-by-default),
> [sign-out](#signing-out-ends-the-identity-providers-session) and
> [GraphQL query limits](#graphql-queries-are-limited-in-cost) change their defaults.

**Contents**

* [Security findings](#security-findings)
  * [Security findings are kept finding by finding](#security-findings-are-kept-finding-by-finding)
  * [Where a finding is exposed, and for how long](#where-a-finding-is-exposed-and-for-how-long)
  * [When a fix reaches a build you ship](#when-a-fix-reaches-a-build-you-ship)
* [Audit trail and evidence](#audit-trail-and-evidence)
  * [Every build keeps a signed audit trail](#every-build-keeps-a-signed-audit-trail)
  * [Validation runs carry their evidence](#validation-runs-carry-their-evidence)
* [Agents](#agents)
  * [Coding agents have their own accounts](#coding-agents-have-their-own-accounts)
  * [Commits and builds written with an agent are marked](#commits-and-builds-written-with-an-agent-are-marked)
  * [Ruling on agents and following their activity](#ruling-on-agents-and-following-their-activity)
* [Delivery scorecard](#delivery-scorecard)
  * [Every project has a delivery scorecard](#every-project-has-a-delivery-scorecard)
  * [Estates set targets for groups of projects](#estates-set-targets-for-groups-of-projects)
* [Promotions, builds and deployments](#promotions-builds-and-deployments)
  * [What a build is missing](#what-a-build-is-missing)
  * [Promotions depending on the promotions of linked builds](#promotions-depending-on-the-promotions-of-linked-builds)
  * [Build links say what a build depends on and what uses it](#build-links-say-what-a-build-depends-on-and-what-uses-it)
  * [A deployment can fail, and be recorded after the fact](#a-deployment-can-fail-and-be-recorded-after-the-fact)
  * [A slot can admit builds by their version](#a-slot-can-admit-builds-by-their-version)
* [Running Yontrack](#running-yontrack)
  * [Upgrades within 6.x without downtime](#upgrades-within-6x-without-downtime)
  * [Several backends, for high availability](#several-backends-for-high-availability)
  * [A restart no longer loses work in progress](#a-restart-no-longer-loses-work-in-progress)
  * [Elasticsearch is no longer needed](#elasticsearch-is-no-longer-needed)
  * [GitHub ingestion and TFC events stay in order, on new queues](#github-ingestion-and-tfc-events-stay-in-order-on-new-queues)
* [Security and access](#security-and-access)
  * [Read-only tokens](#read-only-tokens)
  * [Signing out ends the identity provider's session](#signing-out-ends-the-identity-providers-session)
  * [GraphQL queries are limited in cost](#graphql-queries-are-limited-in-cost)
* [User interface](#user-interface)
  * [Search from anywhere with ⌘K](#search-from-anywhere-with-k)
  * [An events page, with an export and a retention](#an-events-page-with-an-export-and-a-retention)
  * [The last builds of a branch on a dashboard](#the-last-builds-of-a-branch-on-a-dashboard)
  * [The highest promotion of each branch on a dashboard](#the-highest-promotion-of-each-branch-on-a-dashboard)
* [Upgrading from 5.x](#upgrading-from-5x)
  * [Before you upgrade](#before-you-upgrade)
  * [Removed in 6.0](#removed-in-60)
  * [Deprecated in 6.0, removed in 7.0](#deprecated-in-60-removed-in-70)
  * [GitHub workflows no longer receive the `id` input by default](#github-workflows-no-longer-receive-the-id-input-by-default)
  * [The pull request cache is used when it is enabled](#the-pull-request-cache-is-used-when-it-is-enabled)
* [Smaller changes](#smaller-changes)
* [Fixes](#fixes)

## Security findings

Security scans are no longer reduced to counts: Yontrack keeps every finding, follows where it is
exposed, and for how long.

### Security findings are kept finding by finding

A security scan could only be posted as counts per severity, on a CHML validation stamp: the
findings themselves were lost, and nothing said when a vulnerability appeared, where it was still
exposed, or when it was fixed.

https://github.com/user-attachments/assets/f74b1f21-6d79-413a-bbcb-c2bd5574716f

A scan is now sent as the report of a validation run on a stamp of the new _Security findings_ type.
The run gets its status from the counts per severity, with the same thresholds as CHML, and every
finding is kept: one weakness — a CVE, a rule — at one location of one project. Exposure is followed
per branch and per stamp, so a finding is resolved on `main` when the latest scan of `main` no
longer reports it, whatever `release/1.0` says. Bumping a package to a version which is still
vulnerable keeps the finding open. An accepted finding — read from a `.trivyignore.yaml`, a VEX
document or a SARIF suppression, never decided in Yontrack — is counted apart and never fails the
run.

```yaml
SECURITY.IMAGE:
  security-findings:
    warningLevel: HIGH
    warningValue: 1
    failedLevel: CRITICAL
    failedValue: 1
```

The report is sent with the CLI, from Yontrack CLI 6.0.0, or with the `validateBuildWithFindings`
mutation:

```bash
yontrack validate --validation SECURITY.IMAGE findings --format trivy --kind IMAGE --report trivy.json
```

Three formats are read: Yontrack's own `findings` format, SARIF 2.1 — CodeQL, ZAP and any SARIF
tool — and Trivy JSON. SARIF and Trivy are the _Native scanner formats_ licensed feature,
`extension.findings.native-formats`; the `findings` format, and everything below, need no licence.
A `security_finding_new` event is posted when a finding becomes exposed on a branch, and
`security_finding_resolved` when it is fixed.

> A threshold counts exactly one severity, as with CHML: `failedLevel: HIGH` does not fail a report
> with only `CRITICAL` findings. Set the failure on `CRITICAL` and the warning on `HIGH`.

> A stamp switched from CHML to _Security findings_ keeps its chart history. A `sarif` or `trivy`
> report sent without the licence is refused, and fails the pipeline step. Trivy must run with
> `--show-suppressed` for its accepted findings to be reported as accepted rather than resolved.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/findings/findings.html).

### Where a finding is exposed, and for how long

The project page has a _Security_ section — the open findings by severity, and per branch — which
opens the project's findings page, filtered by severity, state, branch, scanner and kind. Its
_Exposed for_ column gives how long each finding has been exposed, longest first, and _fixed after
3 days_ for a resolved one.

![The findings of a project, sorted by how long they have been exposed](6.0.0-findings-project-findings.png)

The page of a finding draws its exposure timeline, one lane per branch: the build it was discovered
in, the build it was fixed in, and how long it was exposed in between, with its earlier periods when
it came back. The validation run page lists the findings of its scan, and searching a CVE —
`CVE-2024-38816` — lists the branches where it is exposed.

![The page of a finding: exposed for 9 days on `main` until 2.4.3, still exposed on `release-2.3`](6.0.0-findings-finding.png)

Two dashboard widgets, _Project findings_ and _Branch findings_, and a _Findings_ command on the
branch page, coloured by the highest open severity, give the same counts at a glance.

![The _Project findings_ and _Branch findings_ widgets](6.0.0-findings-widgets.png)

_Finding across projects_, in the _Information_ group of the user menu, follows one external ID — a
CVE, a rule, any other — across all the projects: one row per finding, grouped by project, those
where it is open first, then accepted, then resolved, with the branches exposing it and since when,
then the branches where it is resolved. You find it with a part of its ID, ignoring case, and its
address can be shared — `/extension/findings/fan-out?finding=CVE-2024-38816`. _In all projects →_
leads to it from the finding page and from each finding in the search results. It needs no licence.

![_Finding across projects_ for `CVE-2024-38816`: open on `release-2.3` of petclinic-billing and resolved on its `main`, accepted in petclinic-visits, resolved in petclinic](6.0.0-finding-across-projects.png)

A disabled branch is retired, and the findings do not take it into account anywhere — their pages,
the search, the estates, the scorecards, the widgets. A finding exposed only on disabled branches is
left out of the lists and the counts, rather than read as resolved, since nothing was fixed, and no
finding event is posted for a disabled branch. Its scans are still stored, and enabling the branch
again brings them back, without any event for what happened in the meantime. The widget of a
disabled branch still shows its own findings.

Findings are visible to everybody who can see the project, through the new `ProjectFindingsView`
function, granted by default to every role. Withhold it from a role to restrict them: the projects
you cannot see the findings of are left out of _Finding across projects_, and no count says that
some are hidden.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/findings/findings.html#reading-the-findings).

### When a fix reaches a build you ship

The build which fixed a finding on a branch may never have been promoted: the finding page would say
_fixed in `3.4.2`_ while nothing you ship contained `3.4.2`.

_A fix counts once a build matches_, above the exposure timeline of a finding, reads the end of each
period against a build filter — the criteria of the branch page, entered with _New filter_ or copied
from a filter saved on one of the branches of the finding. A period then ends at the first build, in
build order, at or after the fix, which matches the filter: an older build promoted after the fix
still contains the finding, and does not count. Its lane is red up to the scan which fixed it, then
hatched up to the matching build. _Exposure per branch_ gains an _In a matching build_ column, and
_Exposed for_ adds the filtered duration as a second line — _6 days until BRONZE_.

![A finding read _With promotion BRONZE_: fixed by the scan of 2.4.1, hatched until BRONZE in 2.4.2, then reopened in 2.4.3](6.0.0-finding-boundary-filter.png)

A period with no matching build yet reads _None yet_, its hatching running to now. One where the
finding came back before any build matched reads _Not reached_. One where the filter cannot apply to
the branch — a promotion level or a validation stamp it does not have — reads _Doesn't apply_, and
says why. Only the criteria which test a single build can be used: the number of builds is ignored,
and a filter with a _since_ criterion cannot be chosen.

The filter is a personal setting, kept in your browser for every finding of the project, apart from
the filters of the branch page, and _Permalink_ gives a link to it. In GraphQL,
`FindingExposurePeriod.boundary(filter)` gives the same reading of a period.

> The filter is a way of reading the page, and changes only its _Exposure timeline_ and _Exposure
> per branch_. The state of the finding, its history, the findings of the project, the remediation
> time and the scorecard stay on what the scans say.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/findings/findings.html#reading-a-fix-against-a-build-filter).

## Audit trail and evidence

The history of a build, and the files its validations were based on, are kept in a form which can
be verified.

### Every build keeps a signed audit trail

Nothing used to record the history of a build in a form which could be checked: events kept a user
name, several changes posted no event at all, and anybody with access to the database could rewrite
the past.

https://github.com/user-attachments/assets/248f182a-e264-47d4-b318-4231a3633de5

With the _Audit trail_ licensed feature, `extension.audit-trail`, every build keeps a trail: one
entry per change — its creation, properties, links, validations and their evidence, promotions, run
info and deployments — written in the same transaction as the change, chained to the previous entry
by its hash, and signed by a key of the instance. Each entry names who acted and how: the account,
the token by its name, the identity provider's subject, or the reason of a system action such as an
auto promotion. A time or a user supplied by the caller is kept apart from the server's, so a
backdated validation shows as such.

The _Audit trail_ command of the build page opens the trail, with a _Verification_ badge — _Intact_,
_Partial_ for a build older than its trail, _Broken at seq N_ — its entries, and _Export JSON_. The
export is self-sufficient and can be verified offline with the public key. A daily job verifies the
trails which changed, and posts `trail.verification.failed` when one has been tampered with.

![The _Audit trail_ page of a build: _Intact_, its evidence — one file deleted — and its first entries](6.0.0-audit-trail-page.png)

The key is generated and kept in the confidential store at first use. With the read-only `secret`
store, it must be provisioned as `audit-trail.ed25519` beside the encryption key; until it is,
entries are written unsigned and an error message says so.

> **Keep the key.** There is no key rollover yet: a lost or replaced key makes every earlier
> signature fail to verify. Back it up with the confidential store, and share it across a cluster.

> A trail goes with its build: deleting a build, a branch or a project deletes their trails and
> evidence. A trail is not written while the licence is off, and the gap is not detected.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/audit-trail/index.html).

### Validation runs carry their evidence

A validation run carried a status, a description and data, but not the report it was based on —
which stayed in a CI log until the log expired.

Files — scan reports, SBOMs, test results — can now be attached to a validation run as
**evidence**. Each is stored in an S3-compatible bucket of yours, recorded by its SHA-256 in the
build's trail, and never changed: a new upload is a new evidence. CI uploads it with a multipart
`POST` on `/rest/extension/audit-trail/validation-runs/<id>/evidence`, with the same right as
creating the run.

The validation run page lists its evidence, with an _Upload evidence_ button, and the build's
_Audit trail_ page lists the evidence of all its runs. _Verify including evidence_ re-reads every
file against its SHA-256, and _Download all_ gives a ZIP of the evidence, its manifest and the
trail, to hand over to an auditor. Only PDF, JSON, text and images are shown in the browser;
everything else, HTML reports included, is downloaded. Deleting an evidence needs the new
`EvidenceDelete` function, held by project owners and administrators only, so that a pipeline cannot
erase what it attached, and is recorded in the trail.

The storage is configured with the `ontrack.extension.audit-trail.storage.*` properties —
`endpoint`, `bucket`, `region`, `path-style` (`true` for MinIO), `access-key`, `secret-key`, and
`max-size`, 50 MB by default. While the licence is on and the storage is not configured or not
reachable, a message says so on every page, and the `evidenceStorage` health component is
`DEGRADED`.

The Helm chart 6.x takes the bucket under `auditTrail.storage.*`, or deploys a MinIO-compatible
storage of its own with `auditTrail.minio.enabled: true`. It routes the uploads through an Ingress
of their own, with a body size to match, and maps the instance key from an external secret with
`ontrack.config.secret_key_store.external.auditTrail`.

> The bucket is not in your database backups: back it up on its own. The health of the instance
> can now be `DEGRADED`, with an HTTP 200 — monitoring which only expects `UP` and `DOWN` must
> accept it. Without the Helm chart, CI reaches the upload at `/rest/extension/audit-trail`: an
> ingress routing only `/graphql` and `/hook` to the backend must add that path.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/audit-trail/index.html#evidence-storage).

## Agents

Coding agents are recorded, identified and governed like any other actor of a delivery.

### Coding agents have their own accounts

A coding agent used to call Yontrack with somebody's token — a person's, or a CI account's. Its
actions were signed with that account's name, and nothing on the record told an agent from a
person, so nobody could rule on what agents do, or audit it.

https://github.com/user-attachments/assets/e8935070-29ce-404c-850b-a006b1a389f9

An agent is now an account of its own, identified as `<slug>[agent]` — `claude-code-ci[agent]` —
with a display name, the tool it is (Claude Code, Codex, Copilot, Devin or any other), and exactly
one **owner**, a person who answers for it. You register one from the user menu, _User
information_ > _My agents_ > _Register an agent_, and administrators see them all in _System_ >
_Agents_. An agent never signs in through the identity provider: it works with tokens which its
owner generates on its page, used in the `X-Ontrack-Token` header like any other. It may send two
optional headers, `X-Yontrack-Agent-Session` and `X-Yontrack-Agent-Session-Link`, to say which of
its sessions acted.

Every action of an agent is signed `<slug>[agent]`, never with its owner's name, and carries the
agent, its tool, its owner and its session, as they were at the time of the action. A badge — a
robot, "by _Claude_, owned by _owner_" — shows it wherever an actor is shown: builds, validation
runs, promotions, deployments, the events, the administration pages and the mobile build screen.
The build page gains an _Agents_ section, at the end of the page, listing what agents did on it.

![The build page of an assisted build, with the agent's badge and its tooltip](6.0.0-agents-badges-build.png)

An agent has its owner's rights, narrowed by the **agent policy**:

* it reads what its owner can read, and records evidence — builds, validation runs, links,
  properties — as a CI pipeline does
* it promotes only to a promotion level which admits agents, and deploys only into a slot which
  does
* it never satisfies a manual admission rule: in a slot which admits agents, the agent starts the
  deployment and a person approves it
* it never changes configuration, deletes, overrides or cancels

A role granted to the agent itself is ignored, so demoting or deleting the owner bounds the agent at
once. _Agents admitted_ is set on the promotion level page, or with `agents: true` on the promotion
in `.yontrack/ci.yaml`, and on a slot in its _Setup_ tab, or with `agentsAdmitted: true`. Neither
admits agents by default. Auto promotion is not concerned: when an agent's validations complete a
level, Yontrack promotes as before.

Subscriptions can follow agents with the `actor:agent`, `actor:human` and `agent:<slug>` keywords —
`actor:agent GOLD` on new promotions.

> Agents already working with a person's or a CI token are not converted: register an agent and give
> it a token of its own. Deleting a person deletes their agents and their tokens.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/agents/index.html).

### Commits and builds written with an agent are marked

Nothing used to tell which commits had been written with a coding agent. The change log now reads,
for each commit, the agents which assisted it, from the trailers of its message and from the bot
logins of the SCM:

```
Co-Authored-By: Claude <noreply@anthropic.com>
Assisted-by: Cursor
```

Claude Code, Codex, Copilot and Devin are recognised out of the box, and a human `Co-Authored-By` is
not an assistant. Other conventions are added in _System_ > _Settings_ > _Agent markers_. The change
log page marks each assisted commit, and its header says _1 of 12 commits assisted_. Templated
change logs list the assistants with the `assistants=true` and `assistedCount=true` options, off by
default, so existing templates render as before.

Each build is marked in turn: its _Assisted change_ property, computed in the background from the
commits since the previous build, holds the assistants and _N of M commits_. It is computed when
the commit of the build is set, and removed when that commit is removed. It shows as an
_Assisted_ badge, posts a `build_assisted` event once, and is offered as a filter of the branch
page — _Assisted_, and _Created by_ humans, agents or one agent. A build with no SCM can have it set
by CI, with `yontrack build assisted --from-git A..B` from Yontrack CLI 6.0.0; a value set by CI
is never recomputed, nor removed with the commit.

![The _Agents_ section of a build: the assistants from git, and the actions of agents](6.0.0-agents-build-section.png)

![The commits of a change log, each marked _assisted_](6.0.0-changelog-assisted.png)

> Builds created before 6.0 have no _Assisted change_: they are counted as _Unknown_, and the
> property is only computed for a build when its commit is set.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html#agent-markers).

### Ruling on agents and following their activity

Recording agents is part of the product. Ruling on them, and following what they do across the
projects, is the _Agent governance_ licensed feature, `extension.agents`. It adds:

* _Assisted builds require_, on a promotion level: the validation stamps an assisted build must
  pass before it is promoted — a `CODE.REVIEW` by a person, for example — whoever promotes it. It
  fails closed: a build whose assistance is unknown counts as assisted
* _Evidence from non-agents only_, on a validation stamp: an agent can neither create a run on it
  nor change one
* an _Activity_ tab on each agent, for its owner and the administrators
* the _Agent activity_ dashboard widget — builds, promotions and deployments by agents, and the
  share of assisted builds — and the _Information_ > _Latest agent actions_ page

![The _Agent activity_ widget over the last 30 days](6.0.0-agents-activity-widget.png)

Without the licence, both properties are kept and shown with a notice, but do nothing, and the
activity views say they are not licensed. The actions are still recorded.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/licensing.html#agent-governance).

## Delivery scorecard

How a project delivers is read every day from what Yontrack already records, and judged against
the targets of groups of projects.

### Every project has a delivery scorecard

The promotion charts and the `ontrack_dm_*` metrics measured a promotion level, one chart at a time.
There was no single place to see how a project delivers.

https://github.com/user-attachments/assets/3f714735-2163-4d11-9c9a-e15b98779804

Every project is now read every day, from what Yontrack already records, into nine **readings**:

| Reading | Key |
|---------|-----|
| Lead time | `delivery.leadTime` |
| Frequency | `delivery.frequency` |
| Success rate | `delivery.successRate` |
| Time to restore | `delivery.mttr` |
| Test pass rate | `quality.testPassRate` |
| Test flakiness | `quality.testFlakiness` |
| Security maturity | `security.maturity` |
| Remediation time | `security.remediationTime` |
| Overdue findings | `security.overdue` |

A project's readings go up to each branch's last promotion level, over the last 90 days. A reading
with nothing to measure says why — _No failure in window_, no test stamp — and is never a fake zero.
The project page shows them in a _Scorecard_ section, each with its 90-day history, and the
_Project scorecard_ dashboard widget does the same.

![The _Scorecard_ section of a project: its readings against the targets of an estate](6.0.0-scorecard-section.png)

The readings are computed by a daily job, at 02:00 by default, and kept for 730 days; the window,
the retention and the schedule are in _System_ > _Settings_ > _Delivery scorecard_. Every
computation is exported as the `ontrack_reading` metric, to InfluxDB or Elastic.

The four promotion charts are kept, under the same names and options, but now read the same
samples. Three of them measure differently: the time to restore starts at the **first** build which
was not promoted after a promoted one, not the last; the lead time of a build is counted once, in
the period of its first promotion; and the success rate leaves out the builds still in flight.

> Existing promotion chart widgets change on upgrade: expect longer times to restore for any outage
> longer than one build.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/scorecard/scorecard.html).

### Estates set targets for groups of projects

An **estate** is a group of projects selected by their labels — `portfolio:product` — with a
target for each reading and a marker saying how far a delivery goes: a promotion level, or an
environment. Read up to an environment, the lead time ends at the first deployment there, and the
success rate and the time to restore come from the failed deployments (see
[below](#a-deployment-can-fail-and-be-recorded-after-the-fact)). Each project of an estate gets one
more set of readings, judged against its targets — met or missed, never a score.

The _Scorecards_ entry of the user menu shows each estate as a heatmap, one row per project and one
column per reading, worst projects first. Its _Findings fan-out_ tab lists the most widespread open
findings across the estate, and for one finding, every project and branch where it is exposed,
accepted or fixed.

![An estate: its projects against its targets, worst first](6.0.0-estate-view.png)

![The fan-out of `CVE-2024-38816` across the projects of an estate](6.0.0-estate-fanout.png)

Estates are managed from the _Estates_ entry of the user menu, by the roles which manage labels, or
under `ontrack.config.estates` in CasC. They are the _Delivery scorecard_ licensed feature,
`extension.scorecard`; the readings of a project on its own are not licensed.

> The estates of CasC are authoritative: an estate missing from the list is deleted, with its
> history. A label used by an estate can no longer be deleted.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/scorecard/estates.html).

## Promotions, builds and deployments

Builds, promotions and deployments say more about what a build lacks, what it depends on, and how
a deployment ended.

### What a build is missing

The _Auto promotion conditions_ of 5.5 said what an auto promotion was waiting for, but not what
the promotion checks or a slot's admission rules required, nor that a level without auto promotion
needs a person.

Each promotion level a build has not reached, and each slot it is not deployed into, now has a
_What's missing_ button on the build page. It lists everything the build lacks, grouped — the
validations missing or failed, the promotions required, the checks refused and why, a manual
approval — or says _Ready_ and offers the promotion. It is read-only, and needs nothing more than
seeing the project. Agents ask the same question through `Build.readiness` in GraphQL before
acting, and are told when their own policy is what stops them.

![_What's missing for SILVER_: a failed and a missing validation](6.0.0-build-readiness.png)

On the page of a branch, the conditions of an auto promotion used to be shown only for a build which
had this promotion, on hovering its medal. The _Builds_ view can now also show a greyed medal, in a
dashed outline, for each level with an auto promotion which the build does not have yet. Hovering
this medal, or focusing it with the keyboard, shows the conditions with their state for this build,
and the medal links to the promotion level. A level with no auto promotion gets no such medal.
Medals now follow the order of the promotion levels of the branch, so that a medal stays in place
when its level is granted.

![The _Builds_ view of a branch: build 106 has a greyed SILVER medal in a dashed outline, whose popover says _Not granted_ and lists its conditions, 1/3 validations passed and 0/1 promotion granted](6.0.0-not-granted-medal.png)

These medals are off by default. You turn them on with the _Not-granted medals_ property of a
branch or of a project, or with the _Not-granted medals_ settings for the whole instance, also
available as code under `ontrack.config.settings.not-granted-medals.enabled`. The first of these
levels carrying a value decides, in that order, so a branch can turn them on in a project which has
them off, and the reverse. Deleting the property returns to the next level. In the CI config, the
property's alias is `notGrantedMedals`:

```yaml
project:
  properties:
    notGrantedMedals: true
branch:
  properties:
    notGrantedMedals: false
```

`Branch.notGrantedMedals` in GraphQL gives the answer for a branch. The build page shows the
conditions of a promotion not granted whatever this option says.

> As long as a key is present in the CI config, each CI run overwrites what was edited in the UI.
> A key removed from the YAML leaves the last value in place: to go back to inheriting, set the key
> to `null` (see [Smaller changes](#smaller-changes)).

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#readiness),
> and for the medals of the branch page, the
> [auto promotion](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html#seeing-the-conditions).

### Promotions depending on the promotions of linked builds

The validations and promotions an auto promotion required all belonged to the build's own branch.
Nothing tied a promotion to the state of the builds a build uses: a project auto-versioned on the
`BRONZE` builds of its dependencies, for quick feedback, could not require that these dependencies
had reached `SILVER` before granting its own `SILVER`.

A new type of validation stamp, _Validation on promotion_, is configured with a project, a
promotion level and, optionally, the qualifier of the build links to follow. A build gets a
`PASSED` run for such a stamp as soon as the build it is linked to in this project reaches this
promotion, or as soon as it is linked to a build which already has it. The promotion must be
exactly the configured one: a linked build which is `GOLD` but not `SILVER` does not count.
The run links to the linked build and to its promotion.

Listed among the validations of an auto promotion, these stamps make the promotion wait for the
linked builds. In the CI config, the type's alias is `on-promotion`:

```yaml
branch:
  validations:
    - B-SILVER:
        on-promotion:
          project: B
          promotion: SILVER
    - C-SILVER:
        on-promotion:
          project: C
          qualifier: runtime
          promotion: SILVER
  promotions:
    - SILVER:
        validations:
          - unit-tests
          - B-SILVER
          - C-SILVER
```

When B and C reach `SILVER`, in any order, the build of A using them gets `B-SILVER` and
`C-SILVER`, and is promoted to `SILVER` once `unit-tests` has passed too. A new build of A, keeping
versions of B and C which are already `SILVER`, is validated as soon as its links are created.

When the promotion of a linked build is deleted, and this build has no other run of it, a `FAILED`
run is added to each validation it had granted. With the revocation of the auto promotion enabled,
the promotion of A which relied on it is revoked in turn.

The stamp can also be created from the validation stamp form and the KDSL, and a run can be posted
by hand, without data, to grant the validation for a dependency Yontrack does not track.

It came with [5.5.9](Release-5.5.9) as well.

> The builds which existed before the stamp was configured, and whose linked builds were already
> promoted, are not validated: only a new promotion of a linked build, or a new link, validates a
> build.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#validation-on-promotion),
> and the example of the
> [auto promotion](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html#depending-on-the-promotions-of-linked-builds).

### Build links say what a build depends on and what uses it

Build links used the words upstream and downstream backwards: the _Downstream links_ of a build were
the builds it uses, and its _Upstream links_ the builds using it. Slots, promotions, auto-versioning
and the end-to-end lead time chart use these words the other way round, so the same link read both
ways depending on the page.

The two sides of a link now have their own names: a dependency is a build this build uses, and a
consumer a build which uses it. The sections of the build page and the popover of the link
decoration read _Depends on_ and _Used by_, and so do the tooltips of the _Links_ command and the
notice of its tree view. The links themselves do not change, and upstream and downstream keep their
meaning everywhere else.

![The _Depends on_ and _Used by_ sections of the build page: build 107 of petclinic depends on common-library 3.2.1, and is used by audit-trail-demo 2.4.0 and petclinic-portal 0.9.1](6.0.0-build-links-sections.png)

![The popover of the link decoration of the same build, listing _Depends on_ 1 and _Used by_ 2, each link with its build and its promotions](6.0.0-build-links-decoration.png)

In GraphQL, `Branch.dependencyLinks` and `Branch.consumerLinks` replace `Branch.downstreamLinks`
and `Branch.upstreamLinks`, and `autoVersioning` takes a `refRole`, `CONSUMER` by default or
`DEPENDENCY`, in place of its `direction`. The data of the build link decoration gets
`dependencyCount` and `consumerCount`. The former names keep working and return what they always
did: they are listed in [Deprecated in 6.0, removed in 7.0](#deprecated-in-60-removed-in-70).

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/build-links.html).

### A deployment can fail, and be recorded after the fact

A deployment could be started, finished or cancelled, but not fail: a deployment which went wrong
was cancelled, like one replaced by a newer one. And everything was recorded at the time of the
call.

A running deployment can now be marked as failed — _Mark as failed_ on the deployment page, the
`failSlotPipeline` mutation, or `yontrack slot pipeline fail` with Yontrack CLI 6.0.0 — with a
message. `FAILED` is final, the slot keeps running its last deployment, a `slot-pipeline-failed`
event is posted, and slot workflows can be triggered _On deployment failed_.

A deployment can also be recorded after the fact, with a `dateTime` on its start, finish, failure or
cancellation — `--date` with the CLI — to import a history, or for a CI which reports late. It is
refused in the future, or before what it follows.

![A running deployment, with _Mark as failed_ beside _Finish the deployment_](6.0.0-deployment-mark-as-failed.png)

A slot workflow still running, or a manual approval not answered yet, used to be shown on the
deployment page as an error, in red, with a red _Override_ button. It is now shown as pending — a
spinner, _Waiting for approval_ — and still blocks the deployment.

> API clients reading the status of a deployment must expect `FAILED`. `SlotPipeline.errorMessage`
> now reports the failed checks only: a client using it to know whether a deployment is blocked
> must also read `pendingMessage`.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#failed-deployments).

### A slot can admit builds by their version

A slot used to admit builds by their branch, their promotion, a deployment in another environment
or a manual approval. None of these read the version, so a slot could not tell a release candidate,
an alpha or a GA apart when they came from the same branch and reached the same promotion.

The new _Version pattern_ admission rule, `versionPattern`, reads the version of a build: its
release label when it has one, its name otherwise. It takes `includes` and `excludes`, regular
expressions which match the whole version, ignoring case. A build is admitted when its version
matches one of the inclusions, or there is none, and none of the exclusions. For example, the GA
and beta releases, but no alpha nor release candidate:

```yaml
admissionRules:
  - ruleId: versionPattern
    ruleConfig:
      includes:
        - "\\d+\\.\\d+\\.\\d+(-beta\\.\\d+)?"
```

The rule is set like the others: with _Add admission rule_ in the _Setup_ tab of a slot, in CasC or
in `.yontrack/ci.yaml`. A build it admits is both eligible and deployable. The expressions are read
by Yontrack and by its database alike, so they keep to the syntax both share — `\d`, groups,
alternations, quantifiers. A pattern one of them refuses, such as `\d++` or an inline `(?i)`, is
refused when the rule is saved.

![The admission rules of a production slot, `gaOnly` admitting the GA versions only](6.0.0-slot-version-pattern.png)

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#version-pattern).

## Running Yontrack

Yontrack can be upgraded without downtime and run with several backends, no longer loses work at a
restart, and no longer needs Elasticsearch.

### Upgrades within 6.x without downtime

An upgrade used to stop Yontrack: the backend was restarted, and Yontrack was unavailable for the
whole restart, its database migrations included.

Deployed with the Helm chart 6.x, Yontrack can now be upgraded within a major version — 6.0.x to
6.0.y, or 6.0 to 6.1 — with no failed request and no lost queued work. The backend and the UI are
`Deployment`s, rolled out one new pod at a time: the previous version serves the requests until the
new one is ready, and for a short while both run side by side, on the same database and the same
message broker. It is one value of the chart:

```yaml
ontrack:
  zeroDowntimeUpgrades: true
```

The default, `false`, restarts the backend on every upgrade, as before.

Yontrack makes the overlap safe:

* the database migrations run in two phases. The **expand** migrations only add to the schema, and
  run when the new backend starts. The **contract** migrations drop what only the previous version
  used, and run once it is gone, in a post-upgrade hook of the chart; the ones which ran are listed
  in the `schema_version_contract` table
* the background jobs are scheduled in the database, which both backends share: a job runs once per
  period, on one of them, and never twice at the same time (see
  [below](#several-backends-for-high-availability))
* a stopping backend completes the requests and the queue messages in hand, and a message it could
  not complete is processed by the other one (see
  [above](#a-restart-no-longer-loses-work-in-progress))
* the settings and the properties are no longer cached: a change made through one backend applies to
  the next request served by the other
* the events of a GitHub repository, or of a TFC workspace, are still processed in order (see
  [below](#github-ingestion-and-tfc-events-stay-in-order-on-new-queues))
* when a new version changes the format of the search documents, their rebuild waits two minutes,
  `ontrack.config.search.index.startup-delay`, and runs once, as a job of the `search` category

It requires the encryption keys off the data volume — `ontrack.config.key_store` set to `jdbc`, the
default of the chart, or `secret`, never `file` — and generic ephemeral volumes, from Kubernetes
1.23 or OpenShift 4.11, or `ontrack.persistence.ephemeral.enabled: false` for an `emptyDir` instead.
Postgres must accept the connections of two backends at once. Under ArgoCD there is nothing else to
do; with Helm, upgrade with `--wait`, and without `--atomic`.

While a rollout runs, users with a page open keep the previous UI until they reload it, and the Git
repositories are cloned again on first use, since each new backend pod starts with an empty data
volume. By itself, this is not high availability: a single backend runs between upgrades, unless
you ask for [several](#several-backends-for-high-availability). Outside the chart — Docker Compose,
a single node — nothing changes, and an upgrade restarts Yontrack.

> Without `--wait`, Helm runs the contract migrations as soon as the manifests are applied, while
> the previous version may still be running, and breaks it. A rollback to the previous minor
> version is only safe while the rollout is in progress: once the contract migrations have run, what
> the previous version used may be gone.

> The upgrade to 6.0 itself restarts Yontrack: the chart 6.x replaces the `StatefulSet` of the
> backend by a `Deployment`, whatever `ontrack.zeroDowntimeUpgrades` says. With `true`, the former
> data volume, the `<release>-yontrack-chart` PVC, is no longer used, and is left for you to delete.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/zero-downtime-upgrades.html).

### Several backends, for high availability

https://github.com/user-attachments/assets/b12342f9-68e0-4b79-b411-670730b99e16

The backend used to run as a single replica between upgrades: the drain of its node, its eviction
or its loss was an outage until Kubernetes started it again. Several backends could not have run
side by side for long — each one scheduled every job, kept its own cache of the settings and the
properties, and showed its own view of the jobs.

Deployed with the Helm chart 6.x, Yontrack can now run several backends permanently:

```yaml
ontrack:
  zeroDowntimeUpgrades: true
  replicas: 2
```

The chart refuses more than one replica without `zeroDowntimeUpgrades: true`, whose requirements
all apply, or with the `file` key store. It adds a `PodDisruptionBudget`, which lets one backend pod
at a time be evicted, and spreads the pods over the nodes, `ontrack.topologySpread`. Each replica
counts in the connections of the database: with the defaults, two replicas need up to 130, three
160.

A planned disruption — a node drain, an eviction, a rolling upgrade — then fails no request. The
loss of a pod fails the requests in flight on it, and only those: the service carries on, its queued
work is processed by another replica, and its jobs run again at their next fire.

Every replica serves the requests, runs the jobs and consumes the queues; there is no leader. They
share their state through the database and the message broker:

* a change of the settings or of a property made through one replica applies to the next request
  served by any other — a revoked permission, a rotated webhook secret
* the encryption key is generated once for all the replicas, and a key imported through one of them
  is used by all
* the startup tasks, the configuration as code among them, run one replica at a time, even when
  several start together
* each replica has its own Git clones, which it fetches before reading them when its last fetch is
  older than one minute, `ontrack.config.extension.git.remote.freshness`. Resetting the Git
  synchronisation of a project resets it on every replica
* the missing-remote failures which disable a project are counted over all the replicas, and every
  replica says _Search index is being built_ while one rebuilds it

The jobs are scheduled by Quartz, in the database, and behave the same with one backend as with
several:

* a periodic job runs once per period for the whole installation. Its runs start one period apart,
  whatever their duration, where the next run used to start one period after the end of the
  previous one. A run missed while no backend could take it fires once, as soon as one can
* the _Jobs_ page shows the jobs of every replica, the replica each one is running on, its progress,
  its last run and its last error. _Stop_ works from any replica, and _Run now_ says when the job is
  already running
* _Pause all_ is stored: it applies to every replica, survives restarts, and lasts until the jobs
  are resumed. It replaces `ontrack.config.jobs.paused-at-startup`, which is deprecated
* a few jobs refresh what is particular to each replica — the gauges of the audit trail evidence,
  the probe of its storage, the gauges of the GitHub App rate limits. They are not on the _Jobs_
  page, and their failures are counted by `ontrack_job_replica_error`

The middleware the chart bundles still runs as single instances — Postgres, RabbitMQ, the Postgres
of the local Keycloak, MinIO — and still interrupts Yontrack when it goes down. Where it must not,
point Yontrack at a managed database, an external S3 storage and an external OIDC provider.

> Every metric now carries the name of the replica reporting it in its `application_instance` tag:
> the host name — the pod name in Kubernetes — where it used to be `ontrack` everywhere. In a
> container, a dashboard or an alert selecting `application_instance="ontrack"` must be changed.
> With several replicas, the gauges read from the database — entity counts, jobs, pending queue
> messages, auto-versioning states — are aggregated with `max`, not `sum`.

> `ontrack.config.search.index.reset` is a recovery switch, not a setting to keep: while it is set,
> every start of every replica rebuilds the search documents of every type, and a replica starting
> while another one rebuilds may rebuild them again. Turn it off once the rebuild is done.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/high-availability.html).

### A restart no longer loses work in progress

Notifications, workflows and auto-versioning orders go through queues. Yontrack used to take a
message off its queue before processing it: stopped in the middle — by a restart, an upgrade or a
crash — it lost that notification, that auto-versioning order or that workflow node, and a workflow
which had lost a node stayed running forever. Most notifications, and every GitHub ingestion
payload, are sent as the system: one still waiting in its queue at a restart failed after it.

A message now leaves its queue only once it has been processed. One in hand when Yontrack stops is
delivered again when Yontrack is back, and one already processed is not processed twice. It is
processed under the identity which sent it, the system included. The auto-versioning orders of one
target branch are still processed one at a time.

Two computations which ran in the background, after a change, were queued in the memory of the
process only, and lost with it: the _Assisted change_ of a new build, and the update of the search
after a project or a branch was renamed — which no later job ever corrected. They now go through
queues as well, and survive a restart the same way.

A workflow node now belongs to the Yontrack process which runs it. A few minutes after that process
has stopped — 3 by default — the nodes it left unfinished are recovered:

* a node which had not started executing — still waiting for its parents, or not picked up yet — is
  resumed, under the identity of whoever launched the workflow
* a node which was executing is put in error, with _Interrupted: the Yontrack process running this
  node stopped._, and its workflow is stopped. It is not run again: its action — a message, a
  pipeline, a pull request — may already have happened

A node of a workflow older than one day is put in error rather than resumed. These durations are set
by the `ontrack.config.extension.workflows.recovery.*` properties.

> A notification may be sent twice, when Yontrack stops after sending it but before recording it:
> it is processed again at the restart.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/workflows/workflows.html#workflows-interrupted-by-a-stop-of-yontrack).

### Elasticsearch is no longer needed

Yontrack 5 needed an Elasticsearch cluster for its search. Yontrack 6 searches in its Postgres
database, and a change is searchable as soon as it is made.

Elasticsearch is now only used by the metrics export, when it is enabled. Without it, retire the
cluster and the `spring.elasticsearch.*` properties; with the Helm chart, remove
`elasticsearch.enabled` and the values of the Elasticsearch sub-chart, which is gone, and delete its
volume.

At the first start, the search is rebuilt in the background. Yontrack is usable meanwhile, but the
searches are incomplete and say _Search index is being built_ until it is done — the commits take
longest. The `elasticsearch` jobs become the `search` jobs, and the `ontrack_elasticsearch_*`
metrics become `ontrack_search_*`.

> `elasticsearch.enabled: true` makes the Helm chart 6.x fail to render.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/search-index.html).

### GitHub ingestion and TFC events stay in order, on new queues

The GitHub ingestion processes the events of a repository in order, and the TFC hooks those of a
workspace, by giving each of their queues a single consumer. Each backend used to add its own, so
while two backends ran side by side — during an upgrade without downtime, or with several replicas
— the events of one repository could be processed at the same time, and out of order.

Their RabbitMQ queues are now declared with a single active consumer: the broker delivers their
messages to one backend at a time, whatever the number of backends, and hands over to another when
it goes away. The arguments of an existing queue cannot change, so these queues and their exchanges
are renamed:

* GitHub ingestion: the `github.ingestion.v2` exchange, and the `github.ingestion.v2.default`,
  `github.ingestion.v2.default.N` and `github.ingestion.v2.<name>` queues
* TFC: the `ontrack.queue.tfc.v2` exchange, and the `ontrack.queue.tfc.v2.N` queues

There is nothing to do: the _Legacy queue cleanup_ job deletes, every 10 minutes, the old queues no
backend consumes any more, then the old exchanges. The `queue` tag of
`ontrack_extension_github_ingestion_queue_consumed_count`, the queue stored with the new GitHub
ingestion payloads — which the `queue` filter of their GraphQL query matches — and the queue of the
new TFC records take the new names. The older records keep the old ones.

> The messages left in the old queues when the previous version stops are not moved to the new
> ones, and are never processed.

> See the [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#ordered-queues-github-ingestion-and-tfc).

## Security and access

Tokens can be restricted to reading, signing out ends the session at the identity provider, and
GraphQL queries are limited in cost.

### Read-only tokens

A token used to carry every right of its account, so that a token handed to a script, a dashboard or
an MCP client could alter the record if it leaked.

When you generate a token, on your profile or on the page of an agent, you now choose its _Access_:
_Full_, preselected, or _Read-only_. The choice is never changed afterwards, and the lists of tokens
mark the read-only ones in their _Access_ column. A read-only token reads what its owner can read,
and changes nothing, the data of its owner included: it cannot generate a full token. For an agent,
it comes on top of the agent policy, and such a token records no evidence.

Yontrack refuses, for such a token:

* every GraphQL mutation, including in a document naming a mutation among several operations: none
  of the document runs
* every REST call but `GET`, `HEAD` and `OPTIONS`, with a `403` — `POST /graphql` and
  `POST /rest/search` being the two exceptions
* every hook authenticating with it, recorded as denied

The refusal says why — `read-only token 'dashboard' may not run a mutation` — and creates no audit
or event entry. The `generateToken` and `generateAgentToken` mutations take an optional `readOnly`
input, `false` by default, and a client reads `user { tokenReadOnly }` to know where it stands
before acting. Existing tokens stay on full access, and read-only tokens are not subject to the
licence.

![The tokens of an agent: the _Access_ choice between _Full_ and _Read-only_ when generating one, and two tokens, `demo-read-only` marked _Read-only_ in the _Access_ column](6.0.0-read-only-token.png)

> A read-only token holds only the functions which read projects, findings, subscriptions,
> environments, slots, the SCM catalog and the audits. The functions gating both reads and writes
> are denied: the read-only token of an administrator cannot read the settings, list the tokens of
> other accounts, or see the jobs.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/tokens.html#read-only-tokens).

### Signing out ends the identity provider's session

_Sign out_ used to end the Yontrack session only: the session at the identity provider survived, and
signing in again took one click and no password. Signing out now ends both.

Nothing has to change with the Keycloak provider of the UI. With a generic OIDC provider
(`NEXTAUTH_PROVIDER=oidc` — Auth0, Microsoft Entra ID…), register
`https://<your-yontrack>/api/auth/signout-complete` as a post-logout redirect URI at the provider;
until then, signing out leaves the user on the provider's page. `NEXTAUTH_FEDERATED_SIGNOUT=false`
on the UI keeps the old behaviour.

> On Microsoft Entra ID, signing out of Yontrack signs the browser out of Entra — Outlook and Teams
> included.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/oidc.html#sign-out).

### GraphQL queries are limited in cost

A GraphQL query of any size used to be accepted. A query above one of four limits is now refused
before it runs, with an `ExecutionAborted` error:

| `ontrack.config.graphql.limits.*` | Default |
|-----------------------------------|---------|
| `max-aliases` | `30` |
| `max-directives-per-location` | `3` |
| `max-depth` | `25` |
| `max-complexity` | `1000` |

The UI, the CLI and the MCP server stay well within them. A script with a very large query must
split it, or raise the limit. `ontrack.config.graphql.limits.mode: WARN` lets the queries run and
logs them instead, to see what would be refused before enforcing it; both modes count in
`ontrack_graphql_limits_exceeded_total`.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/graphql-limits.html).

## User interface

A command palette, an events page, and two dashboard widgets.

### Search from anywhere with ⌘K

The search box of the navigation bar listed its results under itself, from an Elasticsearch index.

A command palette replaces it. It opens from any page with ⌘K, Ctrl+K or `/`, and, before you type,
lists the projects, branches and builds you visited last. As you type, it offers the pages of the
user menu which match, then the three best results of each type, with their counts: projects,
branches, builds, releases, build links, Git branches, commits, issues, SCM catalog entries and
security findings. _See all results_ opens a search page, with one filter per type, the matched
words highlighted, and an address which can be shared — `/search?q=billing&type=build`.

An exact name or identifier — a version, a full commit hash, a CVE — comes first, then a prefix,
then words of a message, then, when little else matches, similar spellings. Counts above 1000 are
shown as _1000+_. Results show the current names of projects and branches, after a rename too.

![The command palette for `2.4`: builds, releases, a commit and a project](6.0.0-command-palette.png)

> The `search` GraphQL query takes new arguments, `query` and `types`: its `token` and `type`
> arguments are deprecated.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/search/index.html).

### An events page, with an export and a retention

The events could only be read through `/rest/events`, one entity at a time, and nothing ever
deleted them.

https://github.com/user-attachments/assets/25b009ee-aff1-4bb9-9254-eb91c1a2b612

_Information_ > _Events_ lists every event of the instance, newest first, filtered by time, user,
event type, project and actor, and exports what the filter selects as CSV or JSON. It is reserved
to the new `EventsAudit` global function, held by administrators only, who see every event whatever
the project permissions. The same is available through the `events` GraphQL query.

![_Information_ > _Events_, with an action of an agent among the events](6.0.0-events-page.png)

Events can now be deleted after a retention, set in _System_ > _Settings_ > _Events_ or in CasC.
It is off by default, `0` keeping them forever:

```yaml
ontrack:
  config:
    settings:
      events:
        retentionDays: 365
```

Changes which used to post no event now do: build links added and removed, run info set and
deleted, validation runs deleted or their data changed, and deployments deleted or their workflows
overridden. They can be subscribed to like the others.

> Deleted events cannot be recovered: export them first.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/events.html).

### The last builds of a branch on a dashboard

No dashboard widget used to show a branch the way its page does. The new _Last builds for a branch_
widget shows the last builds of a branch as its page does: one row per build with its promotions,
and one column per validation stamp, where a validation can be run or its status changed. It is
configured with the number of builds, `10` by default, and with the promotion levels and the
validation stamps to display, all of them when none is given. Its key in Dashboards as Code is
`home/LastBuildsForBranch`.

![The last builds of main in petclinic, with their promotions and three validation columns](5.5.8-last-builds-for-branch-widget.png)

A widget's header shows its title, often a custom one — "My branches" — which does not say what kind
of widget it is. In edit mode, the header of each widget now also shows its type — _Branch
statuses_, _Last builds for a branch_ — as a tag before its commands.

Both came with [5.5.8](Release-5.5.8) as well.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/last-builds-for-branch.html).

### The highest promotion of each branch on a dashboard

The _Branch statuses_ widget shows the promotion levels you pick as its columns, which tells you
whether each of them was reached, but not at once where each branch stands. The new _Highest
promotions per branch_ widget shows, for a list of branches, the latest build of each one and the
highest promotion this build reached. The latest build is the newest one, promoted or not: when it
has no promotion, its row says _Not promoted yet_, even if an older build of the branch is promoted.
The highest promotion is the one whose level comes last in the order of the branch's promotion
levels, and none below it is taken as granted — a build can have `GOLD` without `SILVER`.

The widget has two formats. _Table_ shows one line per branch: the branch, its latest build and its
highest promotion. _Ladder_ also shows every promotion level of the branch, lowest first: those
granted to the latest build in full, the others greyed out, and the highest one ringed, so that you
see what the latest build is missing. Hovering over a level tells when the latest build was granted
it, with the description of the level, or that it was not granted; clicking a granted level opens
its promotion run.

![Three branches in the Ladder format, sorted by name: main of petclinic at CANARY, main of petclinic-ui at BRONZE without SILVER, release-1.3 of petclinic not promoted yet](6.0.0-highest-promotions-ladder.png)

The branches are listed in the configuration, each by its exact name or by a `pattern` on the
branches of a project, which brings the most recently active of them, up to `count`, `5` by default.
They are shown according to `sort`, not in the order of the configuration: `LAST_ACTIVITY`, the
default, puts first the branch whose latest build is the most recent, and `NAME` sorts them by name,
`release-5.10` after `release-5.9`. With `showProject: false`, a branch is shown without the name of
its project, which suits a widget whose branches all come from one project — two branches of the
same name in two projects would otherwise look alike.

The configured `format` is the one shown by default; a viewer switches it in the header of the
widget, and their choice is kept in their browser only, needing no right to edit the dashboard. Its
key in Dashboards as Code is `home/HighestPromotionsPerBranch`:

```yaml
- key: "home/HighestPromotionsPerBranch"
  layout: {x: 0, y: 0, w: 12, h: 30}
  config:
    format: LADDER
    showProject: false
    sort: NAME
    branches:
      - project: "my-project"
        branch: "main"
      - project: "my-project"
        pattern: "release-.*"
        count: 3
```

The widget came with [5.5.10](Release-5.5.10) as well, where its branches were shown in the order of
the configuration. A widget configured there is now sorted by last activity, unless you set its
`sort`, and its form no longer reorders the branches.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/highest-promotions-per-branch.html).

## Upgrading from 5.x

What to check and change when upgrading from 5.x: the upgrade path, what is removed and deprecated,
and the defaults which change.

### Before you upgrade

6.0 upgrades in place from any 5.x release: the database migrations run at the first start. A
database whose history goes back to 2017 or earlier has some of its old migrations relabelled on the
way, with nothing to do by hand. From 4.x, upgrade to a 5.x release first and start it once — 6.0 no
longer carries the conversions of 5.0.

Since 5.5.6, Yontrack 5 counts every use of a feature which 6.0 removes. Before upgrading, run 5.5.6
or 5.5.7 through your usual activity — CI pipelines, CasC, API clients — and list what was used:

```
sum by (surface, item) (ontrack_deprecated_usage_total)
```

Every item it lists must be migrated first. Two removals are not counted, and are checked by hand:
the `ingestion.yml` files of GitHub ingestion, and pure-Git projects (see
[Removed in 6.0](#removed-in-60)).

The platform changes underneath:

* Yontrack runs on **JDK 25**. Nothing changes when you run the `nemerosa/ontrack` image; running
  the JAR yourself needs JDK 25
* it runs on **Spring Boot 4**, with no property renamed. The metrics export to Elasticsearch uses
  the 9 client: an Elasticsearch 8 server receiving it must be upgraded
* the dates of the REST API (`/rest/...`) used to be written as arrays of numbers. They are now
  timestamps, `"2025-11-04T09:12:30.123400Z"`. GraphQL is unchanged
* the Postgres `pg_trgm` extension is needed, and created at the first start. If the database user
  of Yontrack cannot create extensions, create it once beforehand
* the Helm chart 6.x is published at `oci://registry-1.docker.io/yontrack/yontrack-chart` only

> See the [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#upgrade-path).

### Removed in 6.0

What the 5 line deprecated is removed. Most of it was counted by `ontrack_deprecated_usage_total`.

**Indicators.** Project indicators, their categories, types, views and portfolios, the GitHub
compliance checks, and the indicators computed from Jenkins pipelines and SonarQube are removed,
with no replacement. Their data, the `PROJECT_INDICATOR_MANAGER` and `GLOBAL_INDICATOR_MANAGER`
roles and their grants are deleted at the first start, and the `ontrack_indicator` metric stops.

**The delivery-metrics extension.** The seven `ontrack_dm_*` metrics are removed, with the _E2E
Promotion Metrics Export_ settings and the `delivery-metrics` jobs. Lead time, success rate and time
to restore are exported as `ontrack_reading` instead — one point per project and reading a day, so
dashboards are rebuilt rather than renamed. The four _time since_ metrics have no replacement.

**Pure-Git support.** The _Git configuration_ of a project, and the Git configurations, are removed:
code is read from GitHub, GitLab or Bitbucket only. A project still using it is left with no SCM at
the first start — no change log, no commit — until it is given one. Move these projects before
upgrading.

**The GraphQL API.** These fields are removed:

| Removed | Use instead |
|---------|-------------|
| `Account.name` | `Account.email` |
| `PromotionLevel.promotionRuns` | `promotionRunsPaginated` |
| `PromotionLevel.autoVersioningTrail`, `PromotionRun.autoVersioningTrail` | `autoVersioningTrailPaginated` |
| `AutoVersioningOrder.targetPaths` | `targetPath` |
| `SearchResult.page`, `SearchResult.uri` | no replacement |
| `VersionInfo.date` | no replacement |
| `HookResponse.info` | `infoLink` |
| `EventSubscriptionPayload.id` | `EventSubscriptionPayload.name` |

**Subscriptions need a name**, in GraphQL and in CasC — 5.x named an unnamed one after a hash of its
content. To keep a subscription created from an unnamed CasC entry, give it the name shown on the
_Subscriptions_ page.

**Auto-versioning** no longer reads the short attribute names: `project`, `branch`, `promotion`,
`path`, `regex`, `property`, `propertyRegex` and `propertyType` are `sourceProject`,
`sourceBranch`, `sourcePromotion`, `targetPath`, `targetRegex`, `targetProperty`,
`targetPropertyRegex` and `targetPropertyType`. A CI configuration still using one fails to apply.

**GitHub ingestion** reads `.github/ontrack/ingestion.yml` in `version: v2` only. A `v1` file keeps
its validation stamp names with `version: v2` and `vs-name-normalization: LEGACY`. This one is not
counted by 5.5: check the files by hand.

**And** the `POST` image endpoints of the promotion levels (use `PUT`), the `#.user?field=name`
templating (use `email`), and the `ontrack.extension.elastic.metrics.api-compatibility-mode`
property.

**The _Refresh interval_ of the _Branch statuses_ widget** is removed from its form, with no
replacement: no code ever read it, and setting it never refreshed anything. A dashboard which still
carries `refreshInterval`, stored or imported as YAML, keeps working; the key is ignored, and goes
away the next time the widget is edited. It was never deprecated, and is not counted by 5.5.

> The CasC keys of the removed settings are ignored with a warning, and do not stop the startup.

> See the [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#removed).

### Deprecated in 6.0, removed in 7.0

These keep working in every 6.x release, are counted by `ontrack_deprecated_usage_total`, and are
removed in 7.0:

* the `token` and `type` arguments of the `search` query, and its `pageInfo` and `pageItems`
* the `/rest/events/root` and `/rest/events/<type>/<id>` endpoints — the `events` GraphQL query
  replaces them, for administrators only
* authenticating a GitHub configuration with a user and a password — use a token or a GitHub App
* the kebab-case CasC aliases of the GitHub configurations, of the webhooks and of
  `channel-config` — `workflow-send-id` becomes `workflowSendId`
* the `ontrack.extension.queue.general.warn-if-async` property, replaced by `warn-if-sync`
* the `ontrack.config.jobs.paused-at-startup` property, which now pauses the jobs of every replica
  until they are resumed — use _Pause all_ on the _Jobs_ page, or the `pauseAllJobs` mutation
* the `ONTRACK_SCM_ISSUES` CI variable, replaced by `YONTRACK_CI_SCM_ISSUES`
* the `downstreamLinks` and `upstreamLinks` fields of `Branch`, replaced by `dependencyLinks` and
  `consumerLinks`, which return the same links
* the `direction` argument of `autoVersioning`, on `Build` and on `Branch`, replaced by `refRole` —
  `DOWN` is `CONSUMER`, `UP` is `DEPENDENCY`

The `linksCount` and `upstreamCount` keys of the data of the build link decoration are removed in
7.0 too, replaced by `dependencyCount` and `consumerCount`. A key inside a JSON value cannot be
counted: these two get no warning, neither in the metric nor in the logs.

> Once `/rest/events` is removed, only administrators will be able to read the events.

> See the [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#newly-deprecated).

### GitHub workflows no longer receive the `id` input by default

5.5.7 introduced the _Send workflow ID_ switch on the GitHub configurations, `workflowSendId`, on
by default. It is now off by default: the auto-versioning post-processing and the GitHub workflow
notifications no longer send the `id` input, and follow the run GitHub returns.

The GitHub configurations stored by Yontrack — created in the UI or through GraphQL — are migrated
with the switch on, and do not change. A configuration defined in **CasC** without the key is read
again at every start, and becomes off.

> A workflow which still declares the `id` input is then refused by GitHub, which requires the
> inputs of a dispatch to match the inputs of the workflow. Either add `workflowSendId: true` to
> the configuration in CasC, or remove the `id` input and its artifact upload from the workflows.
> On a GitHub Enterprise Server which does not return the run, keep it on.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/start/configuration/github.html#dispatching-workflows).

### The pull request cache is used when it is enabled

The cache of the pull requests worked the wrong way round: enabled — the default — every lookup went
to the SCM, and disabling it turned it on. It is now used when enabled, for 6 hours by default
(`ontrack.config.extension.git.pull-requests.cache.duration`).

This concerns installations with `ontrack.config.extension.git.pull-requests.enabled: true` only.
The title and status of a pull request may now be up to 6 hours old; set
`ontrack.config.extension.git.pull-requests.cache.enabled: false` to read them every time, as
before.

## Smaller changes

* [#1195](https://github.com/yontrack/yontrack/issues/1195) the _Builds_ and _Pipeline_ views of
  a branch have the _Auto refresh_ the _Delivery map_ had, from 5 seconds to 10 minutes. A refresh
  keeps the builds shown and the builds selected. _Load more_ no longer shows builds twice after a
  reload
* [#2003](https://github.com/yontrack/yontrack/issues/2003) GitHub ingestion used to re-validate a
  stamp by deleting its validation run and creating it again, losing its status history. Sending the
  same status again now updates the run in place; a different status creates a new run beside the
  old one
* [#2042](https://github.com/yontrack/yontrack/issues/2042),
  [#2043](https://github.com/yontrack/yontrack/issues/2043) the `slot-pipeline-*` events and
  `update_build_display_name` used to carry the time and the user of the build's creation. They now
  carry those of the action
* [#1951](https://github.com/yontrack/yontrack/issues/1951) the auto-versioning success notification
  of a direct push used to show an empty _Pull request_ line. It now links the commit, through the
  new `CHANGE_NAME` and `CHANGE_LINK` values
* [#1738](https://github.com/yontrack/yontrack/issues/1738) _Force deployment_ used to report a
  success when the deployment was refused. The refusal is now shown in the dialog
* [#1932](https://github.com/yontrack/yontrack/issues/1932),
  [#2108](https://github.com/yontrack/yontrack/issues/2108) the headers of long tables stay visible
  as they scroll. On the branch page, the validation stamp columns used to be spread across the
  page; they now keep the width of their content and sit right after the promotions, the blank space
  left at the end of the row
* [#2039](https://github.com/yontrack/yontrack/issues/2039) in the lists of projects, the label chips
  are quieter, so that the project names stand out
* [#2054](https://github.com/yontrack/yontrack/issues/2054) on the build page, _Promotions_ and
  _Environments_ used to leave an empty area under them. They now fill the left column, level with
  _Validations_
* [#2106](https://github.com/yontrack/yontrack/issues/2106) the build page had lost the _Change log_
  command of version 4. It is back, after _Links_, and opens the change log between the build and
  the one before it on its branch. It is shown only when the branch has change logs and the build is
  not its first
* [#2109](https://github.com/yontrack/yontrack/issues/2109) the link decoration of a build used to
  show only when the build used other builds, with their count as its hint. It now shows for the
  builds used by others too, and hovering or focusing it lists the links on both sides, _Depends on_
  and _Used by_, each with its build and its promotions. It lists up to
  `ontrack.config.build-links.decoration-max-links` links on each side, `10` by default; the others
  are on the links page of the build
* [#2132](https://github.com/yontrack/yontrack/issues/2132) the CI config could set a property but
  never remove it: a key removed from the YAML left its last value on the entity. A key set to
  `null` now deletes the property, by its alias or its class name, and keeps it absent on every run;
  a key left out still leaves the property as it is. In YAML, an empty `key:` is a `null` too, and
  deletes the property
* [#2094](https://github.com/yontrack/yontrack/issues/2094) a successful job run now keeps its last
  message in the history of the job, `jobHistory { message }` in GraphQL, where only a failed run
  used to keep one — a run which did nothing says why
* [#2107](https://github.com/yontrack/yontrack/issues/2107) the `dev` profile used to enable every
  licensed feature, with no licence, on the published image as well. It now enables them only with a
  development key, which a production instance refuses. Without one, the instance runs with every
  licensed feature off, and its banner says _Development license without a key: licensed features
  are disabled._ An instance started with `SPRING_PROFILES_ACTIVE=dev` to use the licensed features
  loses them; they need a licence, which you get by contacting Yontrack at <https://yontrack.com>
* [#2118](https://github.com/yontrack/yontrack/issues/2118) the popover opened by clicking the
  status of a validation run had no way to the page of the run. It now has an _Open run_ link, also
  for the users who cannot change the status
* the UI moves to Next.js 16, React 19 and Ant Design 6, whose default look is adopted

## Fixes

* [#1996](https://github.com/yontrack/yontrack/issues/1996) a job finishing very quickly could stay
  _running_ forever, and never run again
* saved settings could be undone in the cache by a read at the same time, and the old value served
  for hours — turning off _Grant project view to all_ could leave it on. Settings now apply as soon
  as they are saved
* a workflow node cancelled because its workflow was stopped used to blame its parents' conditions.
  It now says that the workflow was stopped
* [#2051](https://github.com/yontrack/yontrack/issues/2051),
  [#2052](https://github.com/yontrack/yontrack/issues/2052) a property whose stored value could no
  longer be read — a Bitbucket Cloud configuration still stored as before 5.5, for example — broke
  the whole page of its entity, could not be deleted, and stopped the Git jobs of every project. It
  is now listed with the reason why it cannot be read, and _Edit_ or _Delete_ fix it from the page;
  the other projects keep their Git jobs, and deleting a configuration still cleans up its
  properties
* [#2084](https://github.com/yontrack/yontrack/issues/2084) on GitLab and Bitbucket, auto-versioning
  used to report its upgrade branch as merged when the push of the merge was refused — somebody had
  pushed to the target branch in the meantime — and deleted the upgrade branch: the change was lost.
  A refused push is now merged and pushed again, a few times, before the order fails with the
  reason; two orders on the same target branch are merged one after the other
* [#2089](https://github.com/yontrack/yontrack/issues/2089) a GitHub configuration edited to use
  another GitHub App — its ID, its key or its account — kept the token of the previous one for up to
  an hour. It now gets a new token at once
* [#2075](https://github.com/yontrack/yontrack/issues/2075) the _Environments_ of a build said _This
  project has no deployment slot._ when its slots could not be read, and a single slot whose
  admission rule failed hid all the others. A rule which fails now refuses the build, and is logged,
  while the other slots are still shown and offered for deployment; an error is shown as an error,
  on the build page and in the slot graph of the project
* [#2095](https://github.com/yontrack/yontrack/issues/2095) the Docker Compose file of the
  repository, for trying Yontrack locally, came with an evaluation licence which had expired at the
  end of 2025: every page showed an error, and no project could be created. Its evaluation licence
  is now valid until 31 December 2027
* [#2111](https://github.com/yontrack/yontrack/issues/2111) the auto-versioning post-processing on
  GitHub used to wait 5 minutes for its workflow run to complete, whatever _Retries_ and _Retry
  interval_ said, and ended the order in `ERROR` even when the run had succeeded later. The wait now
  lasts at most _Retries_ x _Retry interval_, which is still 5 minutes by default
* [#2112](https://github.com/yontrack/yontrack/issues/2112) the form of the _Validations of last
  promoted build_ widget used to show its _Promotion level_ blank, and saving it without selecting a
  level again lost the level. The form now shows the current one
* [#2117](https://github.com/yontrack/yontrack/issues/2117) the project selector used to ignore what
  you typed while a search was running, and stayed on the results of the first letters. It now
  searches for the latest text, and a late response no longer replaces a newer one
* the `POST /rest/search/index/type/{type}` and `POST /rest/search/index/reset` endpoints now
  require the _application management_ function, which the administrators hold. Anybody else gets a
  `403`
* the tokens of an account, in the `tokens` field of `Account` in GraphQL, can now be read only by
  the account itself, by the owner of an agent, and by the holders of `AccountManagement`
* [#2133](https://github.com/yontrack/yontrack/issues/2133) the JSON schema of the CI config used to
  flag a project, a branch or a build setting several properties as invalid, although all of them
  were read. It now accepts them
* in the environments matrix, choosing _All_ and searching before the screen had caught up used to
  put the scope back on _Favourites_, which on an account with a favourite could leave the matrix
  empty. The matrix now keeps both changes
* [#1684](https://github.com/yontrack/yontrack/issues/1684) a workflow refused when it was saved
  used to name the rejected node only for a notification; any other node gave the message of its
  executor alone, leaving you to guess which node it was about. The error now names the node and the
  workflow, whatever the type of the node:
  `Configuration of node "start" in workflow "Some workflow" is not valid > Target cannot be blank`
* [#2135](https://github.com/yontrack/yontrack/issues/2135) on a wide window, the page of a workflow
  instance left an empty column on the right of its description and its graph. They now take the
  full width of the page
* in the build filter form, the promotion of a linked build used to be chosen among the validation
  stamps of the branch of the filter, which could never match. Its name is now typed
