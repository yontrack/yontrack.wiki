# Release 5.5.0

5.5 is the largest release of the 5 line so far. Two source-control platforms become first-class
citizens, the environments screens are rebuilt around what people do rather than around the data
model, project labels get a user interface, and the shipped defaults are tightened.

* **GitLab** gains everything it never had: a change log, auto-versioning merge requests, CI
  configuration engines, a pipeline notification channel and post-processing
* **Bitbucket Cloud** is reworked onto Atlassian's current authentication, and gains the same set
* the **environments screens** are redesigned: a project × environment matrix, a slot drawer, a
  deployment page which says what is blocking, and a journey strip on the build page
* **project labels** get an administration page, chips wherever a project is named, filters on
  every project list, and label providers are removed
* **security defaults** are narrowed — CORS, the management port, the headers the UI sends — and
  the shipped images are clear of their known criticals

> **This release needs attention on upgrade.** Five changes are not backwards compatible:
> [CORS](#cross-origin-calls-are-refused-by-default) and
> [the management port](#the-management-port-exposes-three-endpoints) change their defaults,
> [label providers](#project-labels-have-a-user-interface) and
> [the `environments` settings](#the-environments-screens-are-rebuilt-around-the-deployment) are
> removed and take their configuration-as-code keys with them, and
> [Bitbucket Cloud configurations](#bitbucket-cloud-is-reworked-onto-atlassians-current-authentication)
> must be recreated. Read those sections before upgrading.

**Contents**

* [The environments screens are rebuilt around the deployment](#the-environments-screens-are-rebuilt-around-the-deployment)
* [GitLab is a supported SCM](#gitlab-is-a-supported-scm)
* [Bitbucket Cloud is reworked onto Atlassian's current authentication](#bitbucket-cloud-is-reworked-onto-atlassians-current-authentication)
* [Project labels have a user interface](#project-labels-have-a-user-interface)
* [Cross-origin calls are refused by default](#cross-origin-calls-are-refused-by-default)
* [The management port exposes three endpoints](#the-management-port-exposes-three-endpoints)
* [The UI sends security headers](#the-ui-sends-security-headers)
* [Security fixes in the shipped images](#security-fixes-in-the-shipped-images)
* [A _Details_ command replaces the floating info button](#a-details-command-replaces-the-floating-info-button)
* [Numeric validation stamps in the CI configuration](#numeric-validation-stamps-in-the-ci-configuration)
* [Smaller fixes](#smaller-fixes)
* [The Helm chart has moved](#the-helm-chart-has-moved)
* [Documentation](#documentation)

## The environments screens are rebuilt around the deployment

The environments screens described the model: a list organised by environment, a project page which
asked you to pick a build _and_ a slot before anything happened, and a deployment page which listed
every rule and every workflow of every phase with equal weight. Nothing answered the two questions
people open those screens to ask — _what is running where_, and _why is this deployment stuck_.

Every environments screen has been rebuilt around those two questions, and the experimental banners
are gone.

**The Environments home is a matrix**: one row per project, one column per environment, and in each
cell what that project has running in that environment — the build, its top promotion and how long
it has been there. A deployment on its way is drawn as an overlay on the cell, a red dot marks one
which is held up, and a _behind_ badge marks a slot whose upstream environment holds something
newer. A project which deploys more than once into the same environment — a canary — gets one
nested row per qualifier. Columns with no slot in them are not drawn at all.

Clicking a cell opens the **slot drawer**, which is the same component everywhere it appears: what
is deployed now, what is in flight with what is blocking it, up to three builds which could go next
with _Deploy_ on each, and the last five deployments. It is addressable — `?slot=<id>` survives a
reload — so it can be sent to somebody.

**The deployment page** now answers in three places. The header names the build, its branch and its
promotion, and draws where the deployment has got to — _Candidate_ → _Running_ → _Deployed_, or →
_Cancelled_ — with the one action which would move it beside the bar, and _Cancel_ as a secondary
action. _What's blocking_ lists the checks of the phase the deployment is actually in, failing ones
first, with the fix on the failing row itself: _Answer_ a rule waiting on somebody, _Override_ one
which refuses. Checks which passed fold away behind "N of M checks passed". Down the side is the
audit timeline — every status change, every answer, every override with the justification its
author wrote.

**The slot page** becomes three tabs: the full deployment history, filterable by status, by build
and by user, and paged by the server; the eligible builds, with a _Show all eligible builds_ switch
which widens the list to everything eligible so that "why can I not deploy this?" has somewhere to
be asked; and _Setup_, holding the slot's admission rules and workflows — where a rule can now be
**edited**, rather than deleted and added again.

**The build page** answers "where is my build?" with a **journey strip**: one chip per slot of the
project, in environment order, each carrying this build's state there — deployed, superseded, in
progress, eligible, or not eligible with the reason. The same chips replace the bare environment
icons in the build decorations, in the build search results, in the promotion widget and on the
delivery map.

**Configuration moves out of the way.** A new _Setup_ page, reached from the matrix, is where
environments and slots are created, edited and deleted — it is not what somebody opens the
Environments home to do, and in practice it is done as code. On the way, four permission defects
were fixed: creating a slot was gated on `environment.view` rather than on the slot creation right,
deleting an environment on `environment.create` rather than `environment.delete`, deleting an
admission rule was not checked at all, and the _manual approval_ rule's form exposed neither the
users nor the groups its backend already accepted.

> The `settings.environments` settings section has been **removed**. It carried
> `buildDisplayOption`, which chose how a build's environments were drawn on the promotion dots of
> the build page; those dots are gone, replaced by the journey strip, which always shows every slot
> of the project. A `casc.ontrack.config.settings.environments` block left in a
> configuration-as-code file is rejected as an unknown section, so remove it before upgrading.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html).

![The Environments home matrix](5.5.0-environments-matrix.png)

![The slot drawer over the matrix](5.5.0-slot-drawer.png)

![The deployment page of a blocked candidate](5.5.0-deployment-page.png)

![The journey strip on a build page](5.5.0-build-journey.png)

## GitLab is a supported SCM

GitLab has been in Yontrack for years as a configuration and an issue service, and nothing more.
It had no SCM extension, which meant no change log, no `scm://` file references and no
auto-versioning — the auto-versioning documentation listed it as supported, and was wrong. Its
issue service could not even be selected from the project property form, because the call listing
its configurations returned an empty list.

GitLab now has the same integration surface as GitHub.

* **Change logs.** Commits between two builds come from the compare API, the full history from the
  local synced clone, and issues are rendered with a display of their own, labels and milestone
  included. `scm://gitlab/<configuration>/<project path>/<path>` reads a file, with project paths
  as deep as your subgroups go.
* **Auto-versioning merge requests**, in both approval modes. In `CLIENT` mode Yontrack approves,
  polls `detailed_merge_status` and merges; in `SCM` mode it sets `auto_merge` on the merge request
  and hands the lifecycle over. GitLab is the second SCM after GitHub to honour `SCM` mode rather
  than reject it.
* **CI configuration.** A `gitlab` SCM engine matches a clone URL against your configured instances
  — gitlab.com and self-managed alike — and a `gitlab-ci` CI engine detects a build running in
  GitLab CI/CD and reads its `CI_*` variables. A build gets a pipeline-run property linking to the
  pipeline, and `gitlab-pipeline` becomes a known run-info source type.
* **A `gitlab-pipeline` notification channel**, which triggers a pipeline and, in `SYNC` mode,
  waits for it — usable on its own or as a workflow node.
* **Auto-versioning post-processing** through a GitLab pipeline, with `postProcessing: gitlab`.

Under all of it, the GitLab client was rewritten off `gitlab4j-api` onto the same `RestTemplate`
foundation as the other three SCMs. That closes a long-standing report — the GitHub extension
honoured the JVM proxy settings and the GitLab one ignored them, because the library underneath it
did.

The configuration itself moves to a single `token`: GitLab's API has no password authentication,
and the `password` field already held a personal access token in practice.

> **Existing GitLab configurations are migrated automatically** at startup: the password becomes
> the token, and the user is dropped. A configuration-as-code file setting up GitLab
> configurations must be updated by hand, though — `user` is no longer accepted, and `password` is
> now `token`. The GitLab project property is untouched.

> Pass the GitLab variables to the CLI one by one. `--env-all CI_` would hand Yontrack
> `CI_REPOSITORY_URL` and `CI_JOB_TOKEN`, which carry the job token, and Yontrack does not want
> them.

```yaml
yontrack-config:
  stage: setup
  script:
    - yontrack ci config
      --file .yontrack/ci.yaml
      --env GITLAB_CI --env CI_PROJECT_URL --env CI_PROJECT_PATH --env CI_PROJECT_NAME
      --env CI_COMMIT_SHA --env CI_COMMIT_REF_NAME --env CI_MERGE_REQUEST_IID
      --env CI_PIPELINE_ID --env CI_PIPELINE_IID --env CI_PIPELINE_URL
```

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/start/configuration/gitlab.html),
> and
> [Feeding Yontrack from GitLab CI/CD](https://docs.yontrack.com/yontrack/ref/latest/content/start/feeding/gitlab.html).

## Bitbucket Cloud is reworked onto Atlassian's current authentication

Bitbucket Cloud configurations authenticated with an **app password**, which Atlassian removed on
28 July 2026. The extension had no SCM extension either, so a Bitbucket Cloud project had no change
log, and any pull-request lookup threw.

A configuration now carries an authentication type: `API_TOKEN`, an Atlassian account email and an
API token, which every plan supports; or `ACCESS_TOKEN`, a bearer token, which may be a workspace,
project or repository access token. The workspace moves off the configuration onto the project
property, so one configuration can serve several workspaces.

On that foundation, Bitbucket Cloud gains the same set as GitLab: change logs and `scm://` file
references, auto-versioning pull requests, a `bitbucket-cloud` SCM engine and a
`bitbucket-pipelines` CI engine for the CI configuration, a `bitbucket-pipelines` notification
channel which triggers a pipeline, and auto-versioning post-processing through a pipeline.

Because Bitbucket forbids approving your own pull request, auto-versioning with auto-approval needs
a second identity: `autoMergeEmail` and `autoMergeToken` on the configuration, belonging to an
account which is not the configuration's own. Yontrack approves with it, waits until Bitbucket
accepts the merge, and merges with the configured strategy — `squash` by default. Only the `CLIENT`
approval mode is supported: the Bitbucket Cloud API cannot schedule a merge for when the checks
pass, so an order in `SCM` mode is refused with an explicit error.

> **Bitbucket Cloud configurations must be recreated.** The configuration, its
> configuration-as-code schema, the project property and the SCM catalog provider id — now
> `bitbucket-cloud` rather than `bitbucket` — all changed, with no migration: app passwords are
> gone, so there was nothing to migrate to. Each project's Bitbucket Cloud property must be set
> again, with its workspace.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/start/configuration/bitbucket-cloud.html).

## Project labels have a user interface

Labels existed in the model and in the API, and almost nowhere on screen: there was no page to
manage them, no way to assign them to a project without going through GraphQL, and no list which
showed or filtered on them.

* A **Labels** page, in the _Configurations_ group of the user menu, lists every label with its
  category, name, description and the number of projects carrying it, filtered by a single text
  box. _New label_ creates one; the pencil edits one; deleting asks for confirmation and says how
  many projects it will come off. The page is offered only to holders of `LabelManagement`.
* A project's labels are shown **next to its name**, and a _Labels_ command in the project's
  command bar opens a dialog listing every label as a checkbox — ticking is assigning. The command
  is there only for users who may change that project's labels.
* **Every project list shows them** — the _All projects_ and _Favourite projects_ widgets included
  — and the _All projects_ widget gains a label selector beside its name box. Several labels narrow
  the list to the projects carrying all of them. Like the name filter, the selection is transient:
  it is not saved in the widget's configuration.
* **Every label has a page**, reached by clicking it anywhere, listing the projects which carry it
  — and only the ones the reader may see, so it is a safe link to send to anyone.
* **On a phone**, the project list filters by label as well as by name. That is all the mobile UI
  does with labels; creating and assigning them stays on the desktop.
* **From automation**, `createLabel`, `updateLabel`, `deleteLabel` and `setProjectLabels` write
  them, and both `projects(labels:)` and `paginatedProjects(labels:)` filter on the `category:name`
  display strings.

Label chips also became readable. The foreground colour was picked from HSL lightness, which a
saturated colour scores low on however bright it looks, so bright labels got white text — Material
yellow came out at a contrast ratio of 1.22:1. Black or white is now chosen by WCAG relative
luminance, whichever wins the contrast, and a new label defaults to the brand grey rather than to
Ant Design's primary blue.

> **Label providers are removed.** Labels computed by a job are gone, and with them the
> `label-provider-job` configuration-as-code key: a casc file still carrying it makes Yontrack
> **refuse to start**, so remove it before upgrading. Computed labels themselves are deleted by a
> migration at startup. Labels assigned by hand are untouched.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/project-labels.html).

![The Labels page](5.5.0-labels-admin.png)

![Label chips on a project page](5.5.0-project-labels.png)

## Cross-origin calls are refused by default

The API answered cross-origin browser calls from **any** origin:
`spring.graphql.cors.allowed-origins` was `*`, and the mappings for `/graphql/**`, `/rest/**`,
`/extension/**` and `/hook/secured/**` set no origin restriction at all. A page on any site
could read what the API returned, given a token.

The default is now same-origin only. An origin which must call the API from a browser is listed
explicitly:

```yaml
ontrack:
  config:
    security:
      cors:
        allowed-origins:
          - https://portal.example.com
```

The hooks under `/hook/secured/...` never accept a cross-origin call, whatever the list says: they
are called by servers, not by browsers.

> Yontrack itself is unaffected, and so is everything which is not a browser. The desktop and
> mobile UIs never call the API from the browser — the browser talks to the UI, and the UI's server
> calls the API — and the CLI, the GitHub Actions, the MCP server, webhooks and your own scripts do
> not go through CORS at all. **Only a page on another site calling the API directly from a
> browser needs its origin listed.**

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/cors.html).

## The management port exposes three endpoints

The management port — 8800, under `/manage` — has no authentication, and was protected only by not
being routed. It exposed **every** actuator endpoint, `env`, `configprops`, `beans` and `heapdump`
among them, and health returned its full details. One ingress routing 8800 handed all of that to
whoever asked.

Only `health`, `info` and `prometheus` are now exposed, health returns its overall status without
component details, and every other endpoint answers as if it did not exist. The Docker Compose
files shipped as starting points bind the port to `127.0.0.1` rather than publishing it.

Anything else is re-enabled explicitly, and the property replaces the default list rather than
adding to it:

```yaml
MANAGEMENT_ENDPOINTS_WEB_EXPOSURE_INCLUDE: "health,info,prometheus,graphql"
```

> If your monitoring or tooling reads an actuator endpoint other than those three — or reads the
> health details — it stops working on upgrade until you list it. The management port must still
> never be exposed publicly: it has no authentication, whatever it exposes.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/management-port.html).

## The UI sends security headers

The UI sent no security headers at all. It now sends `X-Content-Type-Options: nosniff`, a
`Referrer-Policy` of `strict-origin-when-cross-origin`, a `Permissions-Policy` denying the browser
features it does not use, and `Content-Security-Policy: frame-ancestors 'self'` with
`X-Frame-Options: SAMEORIGIN` beside it — on the desktop UI, on `/mobile`, on the `/api/*` routes
and on the static files alike.

A full content security policy is sent as **report-only**: the browser reports what it would block
and blocks nothing. If you see `[Report Only]` messages in the browser console while using
Yontrack, they are worth reporting as an issue — they are what decides whether the policy can be
enforced in a later version.

> Yontrack pages may now only be framed by Yontrack. If you embed them in an internal portal or a
> wiki, set `YONTRACK_UI_FRAME_ANCESTORS` on the UI container to the origins allowed to frame them
> — for example `'self' https://portal.example.com`, the quotes around `'self'` being part of the
> value.

> Yontrack deliberately does not send HSTS: `Strict-Transport-Security` belongs to whatever
> terminates TLS in front of it.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/http-headers.html).

## Security fixes in the shipped images

Both images are now clear of their known critical and high vulnerabilities, which they were not:
the backend image reported thirteen criticals, all from libraries the Spring Boot BOM manages.

* Spring Boot moves to 3.5.16, Tomcat is pinned to 10.1.59 and Thymeleaf — which nothing used —
  is dropped, clearing every critical in the backend image; `amqp-client`, `pgjdbc`,
  `msgpack-core` and `commons-beanutils` are pinned to clear the highs.
* The UI image moves off `node:23-alpine`, an odd non-LTS line which reached end of life, to
  `node:24-alpine`, and its runtime stage no longer carries `npm`, `npx`, `corepack` or `yarn`.
* Next.js **image optimisation is turned off**, mitigating an unauthenticated remote-code-execution
  flaw in the `/_next/image` endpoint for which the Next.js line Yontrack runs has no fix. Yontrack
  does not use the optimiser.
* `next-auth` moves to 4.24.15, and `lodash`, `nanoid` and `linkify-it` are bumped.

Yontrack also has a security policy now: vulnerabilities are reported privately through GitHub's
private vulnerability reporting rather than in a public issue.

> Security fixes ship in the next Yontrack release and are **not backported** to older ones. Staying
> on the latest release is how you receive them.

## A _Details_ command replaces the floating info button

Every entity page carried a small unlabelled floating button in the bottom-right corner, which
opened a drawer holding the entity's properties and extra information. People missed it, did not
know what it was for, and could not tell whether anything was behind it.

The floating button is gone. A _Details_ command now sits first in the page header, on the project,
branch, build, promotion level, validation stamp and validation run pages, and opens the same
drawer. It carries a dot when the entity actually has a property or an information entry, so the
drawer no longer has to be opened to find out — and when it is empty and you may edit it, it says
so rather than showing nothing.

## Numeric validation stamps in the CI configuration

`tests`, `chml`, `percentage` and `metrics` could be declared by a short alias in
`.yontrack/ci.yaml`; the numeric threshold type could not, so a numeric validation stamp had to be
created by hand, outside the CI configuration, with its thresholds versioned nowhere. The alias
`number` now exists beside the others:

```yaml
branch:
  validations:
    - SECURITY.SECRETS:
        number:
          failureThreshold: 0
          okIfGreater: false
```

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html).

## Smaller fixes

* [#1838](https://github.com/yontrack/yontrack/issues/1838) Deciding which configured SCM instance
  owns a clone URL used to be a substring test, so a configuration on `https://github.com` matched
  `https://github.com.example/a/b.git` and `https://example/github.com/a/b.git` as happily as the
  real thing — which meant a hostile SCM URL could steer a project at a credential it did not own.
  Both the GitHub and the Bitbucket Server matchers now compare hosts, the SCP-like `git@host:path`
  form included.
* [#1839](https://github.com/yontrack/yontrack/issues/1839) The GitLab client followed the URL the
  remote server named in its `Link` header when paging, and stamps its token on every request it
  makes. It now takes the page number out of that header and nothing else, rebuilding each page's
  URL itself.
* [#1824](https://github.com/yontrack/yontrack/issues/1824) A build's release name is stored as a
  JSON value, and the environments screens rendered the value itself: every cell read
  `89 · [object Object]` rather than `89 · 1.3.9`, the slot drawer had it wrong on every line, and
  the deployment page failed to load outright. The release name is now read as the other screens
  read it.
* [#1837](https://github.com/yontrack/yontrack/issues/1837) An error message containing a `%` was
  passed through string formatting a second time, which threw from inside the block catching the
  real error — so the real cause was lost entirely and you got an
  `UnknownFormatConversionException` instead. Messages are no longer formatted twice.
* [#1815](https://github.com/yontrack/yontrack/issues/1815) Generated icons — the coloured initials
  drawn for an entity with no icon of its own — picked their text colour by a rule the backend had
  already dropped, and 53 of the 720 colours they can take disagreed with it, the worst at a
  contrast ratio of 3.91:1. They now use the same WCAG rule as the label chips, and every generated
  icon clears AA.

## The Helm chart has moved

The Yontrack Helm chart lives at `yontrack/yontrack-chart` and is published under new OCI
coordinates. A new installation reads:

```bash
helm install yontrack oci://registry-1.docker.io/yontrack/yontrack-chart
```

## Documentation

* **Project labels** get a page of their own, covering what a label is, managing them, assigning
  them, finding projects by them, and the two functions behind the permissions
* **Bitbucket Cloud** and **GitLab** each get a configuration page, an auto-versioning page, a
  notification channel page, an SCM engine page and a CI engine page; the GitLab side also gets a
  _Feeding Yontrack from GitLab CI/CD_ page with a complete pipeline
* the **environments** page gains the matrix, the slot page, the deployment page and Setup
* **CORS**, **HTTP security headers** and the **management port** get pages under security and
  operations, each stating what changed in 5.5 and what to set to get the previous behaviour back
* the auto-versioning page's list of supported SCMs was wrong — it named GitLab, which was not
  supported, and omitted Bitbucket Cloud; it now names GitHub, Bitbucket Server, Bitbucket Cloud
  and GitLab, and the auto-approval section covers each
* the CI configuration page documents the validation data type aliases, and gains Bitbucket
  Pipelines and GitLab CI/CD examples
* the getting-started page gains a section on TLS and HSTS, and one on how security updates ship
