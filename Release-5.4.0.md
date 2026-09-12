# Release 5.4.0

5.4 is a large release. It adds a third way to read a branch — a map of everything a build still
has to pass through before it reaches an environment — and a user interface of its own for phones.

* a branch can be read as a **delivery map**: the promotions, validations, environments and
  workflows a build has to go through, and what depends on what
* Yontrack now serves a **mobile UI** on phones, covering the handful of things people do from one:
  look at a build, promote it, deploy it, and see a deployment through
* a change log can be read as a **semantic change log**, grouped by conventional-commit type, ready
  to paste
* several **security fixes**, one of which removes a set of legacy REST endpoints

**Contents**

* [The delivery map (experimental)](#the-delivery-map-experimental)
* [Yontrack on a phone](#yontrack-on-a-phone)
* [A change log can be read as a semantic change log](#a-change-log-can-be-read-as-a-semantic-change-log)
* [Security fixes](#security-fixes)
* [A slot workflow is checked when it is saved](#a-slot-workflow-is-checked-when-it-is-saved)
* [Chart widgets whose target has been deleted](#chart-widgets-whose-target-has-been-deleted)
* [Deployments into qualified slots are visible to currentDeployments](#deployments-into-qualified-slots-are-visible-to-currentdeployments)
* [Documentation](#documentation)

## The delivery map (experimental)

A branch could be read as a list of builds, or — since 5.3.0 — as a promotion pipeline. Both
describe what has already happened. Neither answers the question you ask when a release is late:
_what does this build still have to pass through to reach production, and what is holding it up?_

A third entry in the branch's _View_ menu, _Delivery map_, answers that one. It draws a
**checkpoint** for every promotion level, environment slot and workflow of the branch, and for the
validation stamps taking part in a dependency, then joins them with the lines your configuration
implies: auto promotion, promotion dependencies, the previous promotion condition, slot admission
rules and slot workflows. Lines are drawn differently depending on what they mean — _unlocks_
(reaching the source grants the target by itself), _requires_ (the target cannot be reached until
the source has been) and _emits_ (reaching the source sets the target off, and nothing waits for
it).

Onto that configuration the map paints progress. Each checkpoint names the latest build to have
arrived at it and when, and says how far behind the branch it is — _at head_, or _3 behind_,
counted in builds rather than in time. A validation stamp says whether the build it names passed
or failed there; a slot says which build is deployed in it, even when that build belongs to another
branch.

The map is most useful for what it shows that nothing else does:

* a slot admission rule naming a promotion level or an environment which does not exist draws an
  **unresolved** checkpoint, rather than looking healthy on the slot's own page until a deployment
  refuses with _Promotion not existing_
* a slot the branch can **never reach**, because an admission rule excludes it by name or pattern,
  is drawn and marked as such
* a slot workflow gating a deployment which has never run is drawn with its gate, which is very
  often the reason nothing has ever been deployed there

_Show_ in the toolbar takes validation stamps or workflows off the map, and _Auto refresh_ reloads
it on an interval. A refresh which finds the same checkpoints and the same lines updates the builds
in place and leaves the layout alone, including any checkpoint you dragged.

> The map is a reading of your configuration, not of your history. A map with no lines on it is a
> project whose promotion and deployment rules have never been written down — not a project where
> nothing has happened.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/branch-views/index.html#the-delivery-map-view).

![The View menu of a branch](5.4.0-branch-view-menu.png)

![The delivery map of a branch](5.4.0-delivery-map.png)

![Workflow checkpoints on the delivery map](5.4.0-delivery-map-workflows.png)

![An admission rule pointing at nothing](5.4.0-delivery-map-unresolved.png)

![A maintenance branch whose production slot is unreachable](5.4.0-delivery-map-unreachable.png)

## Yontrack on a phone

Opening Yontrack on a phone used to give you the desktop UI at phone width, which meant panning and
zooming to reach anything. Phones are now redirected to a mobile UI of their own, at `/mobile`.
There is nothing to install and no second address to remember, and a link somebody shares from
their desktop session keeps its subject: a link to a project, a branch, a build, a deployment or a
workflow run lands on that same thing in the mobile UI.

It covers the things people actually do from a phone:

* **find a project and a branch** — the home screen is your favourites, the same ones you starred
  on the desktop, with the full project list one tap away and filterable by name
* **see the latest builds**, with their promotions and the environments they are deployed to
* **search the builds of a branch**, by name and by promotion level
* **promote a build**, including promotion levels which declare required fields
* **deploy a build**, answer its admission rules — a manual approval, say — or override one
  with a reason, then complete or cancel the deployment
* **see what a workflow did** — its status, its steps in order, and the error of any step which
  failed

It is deliberately not a smaller copy of the desktop UI. Configuration and administration,
dashboards, change logs, global search, auto-versioning and the branch views are not on it, and
neither is editing anything. Follow a link to something it does not cover and you land on a short
_Desktop only_ page which names where you were going and offers both ways on, rather than silently
choosing for you.

Tapping your name reaches the account screen: who you are signed in as, the light/dark theme, the
Yontrack version, sign out, and _Open the desktop version_. That last one is a property of the
browser you are holding rather than of your account, and lasts only for the browser session; the
way back is _Mobile version_ in the desktop user menu, which is now reliably tappable at phone
width — at 393 pixels the desktop page bar used to paint over its own user menu, so a tap on it
opened the _New project_ dialog instead.

> The redirect looks at the browser's user agent, and only phones are redirected. **Tablets keep
> the desktop UI**, and a desktop browser is never redirected however narrow you make its window.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/mobile/index.html).

![The mobile home screen](5.4.0-mobile-home.png)

![A build on a phone](5.4.0-mobile-build.png)

![A deployment on a phone, with its admission rules](5.4.0-mobile-deployment.png)

![The account screen](5.4.0-mobile-account.png)

## A change log can be read as a semantic change log

The change log page rendered one thing: boundaries, dependency changes, commits and issues.
Meanwhile the same change log, rendered through templating into a notification, could be grouped
into sections by conventional-commit type — and getting that form meant sending yourself a
notification.

A _View_ menu on the change log page now offers _Semantic_ beside the existing _Classic_. The
semantic view replaces the issues section with the rendered change log, shown as raw text with a
_Copy_ button, exactly as the templating renderer produces it — including for HTML, where the
source is what you want, because the point is to paste the result somewhere else. The boundaries
and the dependency changes stay.

Four options sit in the panel's header: _Format_ (`text`, `markdown`, `html`, `jira` or `slack`),
_Emojis_, _Issues_ — an issues section inside the rendered text — and _Commits_, which brings
the classic commits section back beside it. The view and its options are remembered in your user
preferences, so the page opens the way you last read it on any machine, and they are carried in the
URL, so a link reproduces what you were reading:

```
/extension/scm/changelog?from=1146&to=1149&view=semantic&format=jira&emojis=true
```

A link with no `view=` parameter still means "however _you_ like to read it" for whoever opens it.

> Only commits whose subject carries a conventional-commit type — `feat(api): search owners by
> phone number` — appear in the semantic sections. On a project which does not follow that
> convention the view says so rather than showing an empty panel; turn _Commits_ on to read the
> commits as they are.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html#reading-the-changelog-as-a-semantic-changelog).

![The semantic view of a change log](5.4.0-semantic-changelog.png)

## Security fixes

Three reads which any authenticated account could perform are now checked.

* **Workflow instances.** `workflowInstance` and `workflowInstances` returned any workflow run to
  any signed-in user — the workflow, the full event, the trigger data and every node's output —
  for projects they could not otherwise see. The audit listing now requires the _workflow audit_
  right, which already gated the only page using it, and reading a run by its id now requires
  access to the project the run concerns.
* **Webhooks.** `POST /extension/notifications/webhook/{name}/ping` fired an
  administrator-configured webhook for anybody signed in, and `webhookByName` disclosed its URL.
  Both are now behind the webhook management right, as the webhook listing already was.
* **Legacy REST configuration endpoints.** The per-extension endpoints under
  `/extension/<extension>/configurations` — GitHub, GitLab, Bitbucket Cloud, Bitbucket Server,
  Jenkins, Jira, Artifactory and Terraform Cloud — returned the configurations with no access
  check and with their credentials in clear. They have been **deleted**.

> Nothing in Yontrack called those REST configuration endpoints; the UI and the CLI use GraphQL.
> If you have a script of your own reading configurations over REST, it must move to the `graphql`
> endpoint, where secrets are blanked and access is checked.

## A slot workflow is checked when it is saved

Saving a workflow on a slot checked its nodes but not the shape of the graph, so a workflow with a
cycle, with no root, or with an unresolvable parent was accepted and stored. It failed at the point
where it is most expensive to discover it: during a deployment.

The same structural check every other workflow already went through now runs when a slot workflow
is saved, whether from the edition dialog or from casc, and the cycle is reported then.

## Chart widgets whose target has been deleted

A promotion or validation chart widget pointing at a promotion level or a validation stamp which
had since been deleted stayed on _Loading…_ for ever, with no hint that its configuration was the
problem. The widget now names what it could not resolve. Its title also used to flash an empty
entity name before the query resolved, which it no longer does.

## Deployments into qualified slots are visible to `currentDeployments`

`Build.currentDeployments` declared its `qualifier` argument with a default of the empty qualifier
and used it as a strict filter, so a deployment into a **qualified** slot was missing from every
answer. The argument now has no default, and omitting it means _any qualifier_, matching
`Build.slots`.

> This is a behaviour change for a query which relied on the filtering: pass `qualifier: ""`
> explicitly to get the previous answer back.

## Documentation

* the branch views page gains a section on the delivery map — its checkpoints, the three kinds of
  line, what it does with slots and workflows, and what an unresolved checkpoint means
* the mobile UI has a page of its own, covering what it does, what it deliberately does not do, how
  the phone redirect works and how to move between the two interfaces
* the change logs page documents the semantic view of the change log page and its options
