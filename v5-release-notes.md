# V5 release notes

## V5 content

See [V5 changes](v5-changes).

## Migration from V4

See [V5 migration](v5-migration).

## Changelog

### 5.2

The 5.2 line focuses on the **changelogs** and on making the information you look for easier to reach.

* changelog pages can now be linked to using **build names**, without knowing any internal ID
* auto-versioning pull requests can carry a **semantic changelog**, grouped by conventional commit type
* the changelog page displays its commits immediately, without waiting for the **issues**
* builds can be filtered on their **display name** using a regular expression
* searching for a complete build name or release label returns the **exact match first**
* **auto-promotion** now takes the validations marked as `FIXED` into account
* dashboards and charts keep the **layout and the options** you gave them
* an auto promotion can now be **revoked** when one of its prerequisites is no longer valid

> **Do not use 5.2.0**: the changelog page was unusable in this version, which has been withdrawn.
> Use 5.2.1 instead.

#### 5.2.2

##### Revoking a promotion which is no longer deserved

A promotion which had been granted used to stay granted, even when the validations which triggered
it later failed: a build could keep showing its `SILVER` promotion while the validation behind it
was red.

The _Auto promotion_ property has a new option — _"Revoke the promotion when a prerequisite is no
longer valid"_ — which removes the promotion as soon as one of its prerequisites, a required
validation stamp or a required promotion, stops being valid. The same is available from the
[CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html#auto-revocation):

```yaml
branch:
  promotions:
    - BRONZE:
        validations:
          - build
        autoRevoke: true
```

The option is opt-in and disabled by default: nothing changes for the promotions you have today
unless you enable it.

> Revoking a promotion **deletes** it, but does not undo its effects: the notifications already
> sent, the workflows already started and the auto-versioning pull requests already opened stay as
> they are.

Three behaviours are worth knowing before enabling it:

* deleting a promotion by hand also deletes every downstream promotion which required it and has the
  option enabled — a prerequisite is no longer valid whoever made it untrue. This is also what makes
  "undo a mis-promotion" work down the whole chain
* adding a new prerequisite which then fails on an already promoted build revokes that old
  promotion; nothing happens when the property is edited, only when an actual failing run appears
* every run of the promotion level is revoked, including the ones created by hand: enabling the
  option declares the promotion level fully auto-managed

Enabling the option does not re-evaluate the builds which are already promoted — revocation is
forward-looking, and only reacts to a prerequisite becoming invalid from that point on.

A revocation sends an `auto_promotion_revoked` event, on top of the `delete_promotion_run` event for
the run itself: you can therefore be notified about automatic revocations specifically, as opposed
to someone deleting a promotion.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html),
> which now covers auto promotion and its revocation in one page.

##### Monitoring the revocations

Two new metrics report how many auto promotions are being revoked, both tagged by project and by
promotion level:

* `ontrack_extension_general_auto_promotion_revoke_count` — the number of promotions revoked because
  one of their prerequisites was no longer valid
* `ontrack_extension_general_auto_promotion_revoke_error_count` — the number of revocations which
  failed, to be read together with the count above

A promotion level revoking constantly is usually a sign of a flaky validation rather than of a
broken pipeline, and this is now visible from your monitoring.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/generated/metrics/index.html)
> for the complete list of the metrics.

##### The auto promotion form shows its validations and promotions again

When editing the _Auto promotion_ property of a promotion level, the form displayed only the
_Including_ / _Excluding_ regular expressions: the selectors for the validation stamps and for the
promotions were missing, and the values already saved were not pre-selected.

Both selectors are displayed again, with the values you had stored.

##### Counting the content of an installation

The `entityCounts` GraphQL query returned the number of projects only. It now also returns the
number of branches, promotion levels, validation stamps, builds, promotion runs and validation runs,
making it possible to size an installation, or to feed a monitoring dashboard, in one call.

#### 5.2.1

##### Changelog permalinks using build names

Linking to a changelog page used to require the internal IDs of the two builds, which meant looking
them up first. A changelog URL can now be written by hand, using the name of the project and the
names of the two builds:

```
/extension/scm/my-project/changelog?from=1.2.0&to=1.3.0
```

This makes it possible to publish a changelog link from a release note, a chat message or a CI job,
where only the version numbers are known.

Each boundary is looked for using the _display name_ of the builds first (their release label when
they have one), and then using their name. The boundaries can be given in any order: the changelog is
always computed from the oldest build to the most recent one.

Build names being unique inside a branch and not inside a project, an optional `fromBranch` /
`toBranch` removes any ambiguity:

```
/extension/scm/my-project/changelog?from=1.2.0&fromBranch=release-1.2&to=1.3.0&toBranch=release-1.3
```

When the project, one of the branches or one of the builds cannot be found, the page now tells you
exactly what is missing, instead of displaying a generic error. This applies more widely: "not found"
errors are now reported with their actual message in the UI.

The URL based on the build IDs keeps working, and the same lookup is available through the API using
the new `scmChangeLogByName` GraphQL query, which supports deep changelogs like `scmChangeLog`.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html#using-a-permalink).

##### Semantic changelog in auto-versioning pull requests

The pull requests created by auto-versioning can now embed a changelog grouped
by [conventional commit](https://www.conventionalcommits.org/en/v1.0.0/) type, using the new
`semanticChangelog` field of the `av` templating context:

```yaml
prTitleTemplate: "Deploying ${sourceProject} version ${VERSION}"
prBodyTemplateFormat: "markdown"
prBodyTemplate: |
  Deployment of ${sourceProject} version ${VERSION}.

  ${av.semanticChangelog?issues=true&emojis=true}
```

The reviewers of the PR then see what is actually being upgraded, without having to open Yontrack.
The usual parameters are available: `issues`, `emojis`, `sections`, `exclude` and `dependencies` for
deep changelogs.

Both `${av.changelog}` and `${av.semanticChangelog}` also work now when the auto-versioning is
[triggered from a workflow node](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#triggering-from-a-workflow)
— typically a slot deployment. The changelog used to be rendered empty in this case.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#pr-title-and-body).

##### Filtering builds on their display name

The standard build filter of a branch has a new `With display name` criterion, which keeps only the
builds whose display name — their release label when they have one, their name otherwise — matches a
regular expression.

Because it works on the display name, a single filter covers both the labelled and the unlabelled
builds of a branch: a build labelled `1.2.0` is matched by `^1\.2\.` whatever its name is, and a
build with no label is matched on its own name. The criterion can be used as an ad hoc filter or
saved in a named filter, like the other ones.

The pattern is a PostgreSQL POSIX regular expression, matched in a case-insensitive and unanchored
way: use `^` and `$` to anchor it, and start it with `(?c)` to make it case-sensitive. A pattern
which is not a valid regular expression is rejected when saving a filter; used as an ad hoc filter,
it returns no build rather than an error — a filter which unexpectedly comes back empty is worth
checking for a typo.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/build-filtering/index.html),
> which now covers the complete list of the standard filter criteria.

##### Faster changelog page

The changelog page used to wait for its issues before displaying anything, and issues can take a
while to come back when they are managed by a remote issue service (JIRA, GitHub, ...).

The page and its commits are now displayed straight away, while the issues keep loading in their own
cell.

##### Auto-promotion on fixed validations

A validation run which failed and was later marked as `FIXED` is considered as passed everywhere in
Yontrack — except by the auto-promotion, which ignored it. Marking a failed run as `FIXED` therefore
never granted the promotion it should have.

Marking a validation run as `FIXED` now grants the promotion, like any other passed status.

##### Exact matches first in the build search

When searching for the complete name or release label of a build, the exact match was ranked like
any build merely sharing a prefix with it: searching for `V1-V11` could return `V1-V21` first.

The exact match now comes first in the results, whatever its case.

> The search indexes are reset and repopulated once, in the background, at the first startup of
> 5.2.1. No action is required, but the searches may be incomplete while this runs.

##### Dashboards, layouts and charts

* a page layout you arranged by hand is now restored the next time you open the page, instead of
  falling back to the default layout. Resetting it still goes back to the default layout
* the title of the chart widgets follows the interval and the period you select. This was mostly
  visible when re-importing a [dashboard from YAML](#dashboards-as-code) with different chart
  options: the widgets were showing their previous options in their title
* in the validation stamp page, changing the interval or the period of the charts had no effect at
  all; the charts are now reloaded with the options you select, which are also remembered from one
  visit to the next
* [#1634](https://github.com/yontrack/yontrack/issues/1634) the changelog page collapsed into the
  top-left corner of the screen, all its widgets being reduced to a 1x1 slot. This is the regression
  which made 5.2.0 unusable

##### Documentation

The auto-versioning documentation has been rewritten, with a number of behaviours which had never
been documented: the end-to-end sequence and the eligibility rules, the branch expressions, the
`link` version source, the upgrade branch, the reviewers and the PR templates, the build links and
the back validation, and the triggering from a workflow. The CI config extensions,
the CLI and the GitHub Actions integrations are documented as well.

> [#1156](https://github.com/yontrack/yontrack/issues/1156) The support for **TOML** target files in
> auto-versioning was documented but has never actually been available. The documentation now says so
> explicitly.

### 5.1

#### 5.1.11

##### Dashboard YAML export ready to use

The YAML produced by the _Dashboard_ menu > _Export as YAML_, introduced
in [5.1.9](#dashboards-as-code), had to be edited by hand before it could be used.

It is now ready to use: save it as is, put it under version control, and apply it back using the
_Import dashboards as YAML_ menu or the `applyDashboards` mutation, on any installation.

##### Workflows are no longer left stuck by a database issue

A temporary database issue could leave workflows damaged for good: a node stayed _waiting_ and its
workflow _running_ forever, with no way to tell what had happened.

* workflows now go through a temporary database issue: the operations failing because of one are
  retried automatically
* a node which really cannot be run is marked in error, with the reason, and its workflow is
  stopped — a failed workflow is now visible as such instead of hanging
* a notification which was actually sent is no longer reported as being in error

Also fixed: the JSON schema of the notification channels, which was not available for some channels.

#### 5.1.10

After several years of using legacy PNG icons for the validation run statuses, it was time to modernize them. The new icons are SVGs, which are more flexible and scalable, and they are also more visually appealing. They have also been made easier to understand by adapting both the colours and the shape.

Before:

![Icons before](5.1.10-vrs-icon-before.png)

After:

![Icons after](5.1.10-vrs-icon-after.png)

> Note that statuses that are granted directly are using full-color disks whereas statuses that are granted indirectly are using hollow disks.

![All statues](5.1.10-vrs-icon-all.png)

#### 5.1.9

##### Dashboards as code

Shared dashboards no longer have to be built by hand in the UI: they can now be defined in YAML, stored
in any repository you control, and applied to Yontrack from your CI pipeline.

A dashboard file is a list of dashboards, each one with its name and its widgets:

```yaml
- name: "CI/CD Pipeline Status"
  widgets:
    - key: "home/BranchStatuses"
      layout: { x: 0, y: 0, w: 12, h: 30 }
      config:
        branches:
          - project: "MyProject"
            branch: "main"
        promotionConfigs:
          - promotionLevel: "STAGING"
          - promotionLevel: "PRODUCTION"
        displayValidationResults: true

    - key: "home/LastActiveProjects"
      layout: { x: 0, y: 30, w: 6, h: 25 }
      config:
        count: 10
```

To apply such a file, use the _Dashboard_ menu > _Import dashboards as YAML_, or call the new
`applyDashboards` GraphQL mutation from your pipeline.

To get started from a dashboard you have already built in the UI, select it and use the _Dashboard_
menu > _Export as YAML_ — this gives you a ready-to-use snippet to put under version control. The same
is available programmatically through the `asYaml` field of a dashboard.

Applying a file is idempotent and non-destructive: dashboards are matched by UUID, then by name, and
dashboards which are _not_ listed in the YAML are never deleted. Dashboards managed as code and
dashboards created in the UI can therefore coexist.

> This is deliberately not part of the CasC (Configuration as Code) mechanism, which is tied to the
> deployment of the server: dashboards are owned by the teams, not by the people who deploy Yontrack.
> The `DashboardSharing` permission is required.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/dashboards-as-code.html)
> for the complete format, and the
> [widget reference](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/index.html)
> for the list of available widgets and their configuration.

##### Auto-versioning in PUSH mode does not leave branches behind

When auto-versioning is configured
with [`pushMode: PUSH`](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#push-mode),
Yontrack still creates a temporary upgrade branch, so that post-processing can run on it, before merging
it into the target branch. This branch used to be left on the remote, leaking one branch per version.

It is now deleted right after the merge. The cleanup is done on a best effort basis: the version change
has already landed, so a failed deletion does not turn a successful auto-versioning into an error.

`PR` mode is unchanged: there, the branch is the head of the pull request and its lifecycle belongs to
the SCM.

##### Search in code snippets

`Ctrl+F` (or `Cmd+F`) now opens a search box inside the YAML and JSON viewers and editors — CasC,
GitHub ingestion payloads, queue records, notification outputs, dashboard export, etc. — making large
payloads much easier to navigate.

#### 5.1.8

The [Yontrack promotion](https://docs.yontrack.com/yontrack/ref/latest/content/generated/notifications/notification-backend-yontrack-promotion.html) can now set fields on the promotion run it creates.

#### 5.1.7

In the DORA charts for the promotions, for a given interval, the _start date_ of this interval was displayed, leading to some confusion. This has been replaced by the _end date_ of the interval.

The field values for a promotion run are now accessible using a template. For example:

```text
${promotionRun.field?name=report}
```

to access the value of the `report` field.

#### 5.1.6

Promotion level fields (introduced in 5.1.5) can now be defined directly in the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html#fields). For example:

```yaml
branch:
  promotions:
    BRONZE:
      fields:
        - name: ticket
          displayName: Ticket
          type: TEXT
          required: true
```

#### 5.1.5

Field definitions can now be attached to promotion levels and filled in for promotion runs. This can be used to store meta-information at the promotion run level.

In the UI, defining fields for promotion levels looks like this:

![Promotion levels fields](5.1.5-promotion-level-fields.png)

In this example, we define a field called `acceptance` that is of type _Link_ and is required.

When creating a promotion run, this field must be filled in:

![Promotion run field form](5.1.5-promotion-run-field-form.png)

The field is then displayed in the promotion run page or the tooltips:

![Promotion run fields](5.1.5-promotion-run-fields.png)

The field definitions and values can, of course, be accessed programmatically using the GraphQL API. And the different
clients will soon be able to use them.

> For more information, see the documentation at https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/promotion-level-fields.html

#### 5.1.4

* New widget: "dependencies as a tree" — select a promotion and this widget displays the latest promoted build and its dependencies as a tree:

![Widget dependencies as a tree](5.1.4-widget-dependencies-tree.png)

* [#1612](https://github.com/yontrack/yontrack/issues/1612) - fixing UI issue where the promoter is not displayed in the promotion run popup
* [#1613](https://github.com/yontrack/yontrack/issues/1613) - using slightly bigger icons for the validation stamps in the branch overview page

#### 5.1.3

* [#1606](https://github.com/nemerosa/ontrack/issues/1606) Fixed missing Changelog button in the Validation run history

#### 5.1.2

* [#1607](https://github.com/nemerosa/ontrack/issues/1607) Standard filter validation selection is now sorted and searchable
* [#1608](https://github.com/nemerosa/ontrack/issues/1608) Fixed missing display for the new `PUSHING` auto-versioning state

#### 5.1.1

Documentation and CI updates for the repository rename to `yontrack`.

#### 5.1.0

##### Management of validation stamps

The management of validation stamps has been restored: accessible
from the branch page, you can list the validation stamps, create new ones,
and delete existing ones. You can also reorder them.

##### Auto-versioning can push directly to a branch

When configuring auto-versioning, you can now choose to push directly to a branch instead of creating a pull request:

```yaml
configurations:
  - pushMode: PUSH
    # ...
```

By using the `pushMode` property set to `PUSH` (instead of `PR` by default), you can directly push the auto-versioning changes to the specified branch without creating a pull request first.

See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#push-mode) for more details.

##### Auto-versioning inline docs & JSON schema

When looking at the auto-versioning configuration in the UI, the field names are now the same ones as in the [config](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#configuration):

![AV config fields](5.1.0-av-config-fields.png)

Additionally, the JSON schema for the auto-versioning configuration is now available in the user resources:

![AV JSON schema](5.1.0-av-json-schema.png)

##### Auto-versioning audit layout

In the auto-versioning audit page, the layout has been improved.

You can now select the list of columns you want to display:

![AV Audit layout columns](5.1.0-av-audit-layout-columns.png)

The table extends horizontally to the available width and you can scroll horizontally.

##### Miscellaneous

Fixed a recurring issue with the "Yontrack promotion" notification when used in a workflow triggered by a non-admin user.

Fixed an issue where the outcome of the "Yontrack promotion" (the link to the created promotion) was not displayed immediately. 

### 5.0

#### 5.0.46

Fixing some missing display when using GitHub auto-versioning post-processing based on a GitHub workflow.

Added new GraphQL mutations to support the deletion of links between builds.

#### 5.0.45

Not using the SCM API any longer to index the commits of a repository, but using the locally synchronized Git working
copies. This improves the accuracy and the performance of the searches for commits & issues. This also reduces the cost
of fetching this information when using GitHub.

#### 5.0.43/ 5.0.44

* Missing display for the "promotion dependencies" property
* Configuration of the "auto-disabling branches" property at project level

#### 5.0.42

* Adapting the display of the auto-versioning requests when they are scheduled.
* Fixing a bug in the Yontrack promotion notification configuration

#### 5.0.41

Fixed [#1587](Global function 'NotificationRecordingAccess' is required for Yontrack promotion notification).

#### 5.0.40

Add support for NEXTAUTH_ISSUER_INTERNAL for in-cluster Keycloak setups.

This allows the specification of the Keycloak issuer URL when using Keycloak as the authentication provider in an
in-cluster setup.

This is used by default by the [Yontrack chart](https://github.com/nemerosa/ontrack-chart) starting from version 5.0.37.

#### 5.0.39

It's now possible to configure the promotion dependencies (the list of promotions that must be there before a promotion
is possible) using the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html).

For example:

```yaml
version: v1
configuration:
  defaults:
    branch:
      promotions:
        GOLD: { }
        PLATINUM:
          dependsOn:
            - GOLD
```

In this example, `PLATINUM` promotion is only possible after `GOLD` promotion.

The semantic of `dependsOn` is different from `promotions`:

* `promotions` define the list of other promotions that participate in the auto-promotion of this promotion ("if BRONZE
  is granted and the listed validations are OK, then SILVER is granted automatically")
* `dependsOn` defines the list of promotions that must be completed before the promotion can be completed ("trying to
  promote to SILVER without having completed BRONZE" will fail)

#### 5.0.38

[#1582](https://github.com/nemerosa/ontrack/issues/1582) Wrong merge of validations & promotions in
the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html)
when defining promotion levels auto-promotion using conditional validations & promotions.

#### 5.0.37

Nodes in a workflow that were relying on asynchronous processes (like
the [promotion notification](https://docs.yontrack.com/yontrack/ref/latest/content/generated/notifications/notification-backend-yontrack-promotion.html))
were not waiting for these processes to be completed before passing to the next node(s).

#### 5.0.35 / 5.0.36

The retry connection mechanism, used to leverage connection instabilities to GitHub, has been made
[configurable using CasC](https://docs.yontrack.com/yontrack/ref/latest/content/operations/git-connectivity.html).

#### 5.0.34

The link to the promotion runs was missing in several places:

* promotion notification
* branch links graph nodes

#### 5.0.33

Fixed a bug where branches could not be deleted any longer when they had been the target of auto-versioning.

The connection retry mechanism used by the GitHub integration in Yontrack has been improved:

* connection retries are now done upon an HTTP 5xx error
* connection retries can also be done upon an HTTP 400 error using the `ONTRACK_CONFIG_EXTENSION_GIT_REMOTE_RETRYON400`
  configuration environment variable

Configuration properties for the retry mechanism are available in the
[Git configuration properties](https://docs.yontrack.com/yontrack/ref/latest/content/generated/configurations/net.nemerosa.ontrack.extension.git.GitConfigProperties.html).

#### 5.0.32

Yontrack now supports refreshing the OAuth2 tokens, allowing for longer session times.

#### 5.0.31

Fixed a bug in the project environments dashboard, where environments were not displayed.

#### 5.0.30

Added the `NEXTAUTH_SCOPE` environment variable for the Yontrack UI Docker image, allowing to set the OAuth2 scope.

> It defaults to `openid profile email`.

This is available as a value in the [Yontrack chart](https://github.com/nemerosa/ontrack-chart) version `5.0.30`.

#### 5.0.29

The `ONTRACK_CONFIG_SECURITY_AUTHORIZATION_JWT_CLAIMS_GROUPS` value, used to set specific claims to identify groups
when using OIDC, was not working.

#### 5.0.28

When using the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html)
feature, clients like the [Jenkins pipeline library](https://github.com/nemerosa/ontrack-jenkins-cli-pipeline)
or the [CLI](https://github.com/nemerosa/ontrack-cli) can now set the issue service (like JIRA) using
the `YONTRACK_CI_SCM_ISSUES` environment variable instead of having to define it explicitly.

> The legacy `ONTRACK_SCM_ISSUES` is still supported but deprecated.

The format is `<service id>:<service name`. For example, of your JIRA configuration in Yontrack is called "MyJira",
the value to set is `jira:MyJira`.

#### 5.0.27

#### CI config for branches only

The [CI Config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html) feature
now supports to configure only the project & branch, which can be useful in some cases.

The GraphQL mutation is `configureBranch`.

The [Jenkins pipeline library](https://github.com/nemerosa/ontrack-jenkins-cli-pipeline) step `ontrackCliCIConfigBranch`
is available in version 5.0.20.

The [CLI](https://github.com/nemerosa/ontrack-cli) command `ci config-branch` is available in version 5.0.5.

#### Promotion notification

The new `yontrack-promotion` notification channel is available to create a promotion for any arbitrary build.

It's configured with the project, branch, build & promotion names, all being templates.

Additionally, the `waitForPromotion` flag can be used to wait for the promotion associated notifications to be completed
and successful. The `waitForPromotionTimeout` parameter can be used to set the timeout for the waiting time.

#### 5.0.26

Auto-versioning cron schedule was not displayed correctly in the UI.

#### 5.0.25

In the branch links graph, there is now a button to display the changelog to the latest build when not using this one:

![Branch link graph changelog](5.0.25-branch-links-graph-changelog.png)

#### 5.0.24

In the list of auto-versioning targets for a promotion or a promotion run, only the eligible targets are displayed
by default. There is a new filter to display all targets and/or to filter them on project name.

In the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html#auto-versioning),
you can now specify a filter based on the SCM branch name. For example:

```yaml
version: v1
configuration:
  default:
    branch:
      autoVersioning:
        branchFilter:
          includes:
            - main
            - 'release\\.*'
          excludes:
            - 'release\\1\..*'
```

    #1548 Missing filter on the branch for the AV extension in the CI config

#### 5.0.23

In the branch links graph, when selecting a branch node, the associated links and the corresponding other branch nodes
are now displayed.

In the build page, in the downstream & upstream views, you can now filter on project names.

In the promotion run page and in the promotion level page, when looking at the auto-versioning trail
(where you can see the targets of auto-versioning for this promotion), you can now filter on project name
and on the eligibility of the target.

In the build links graph, it's now possible to navigate to the links of another build directly from the graph.

#### 5.0.19

[#1540](https://github.com/nemerosa/ontrack/issues/1540) In the AV audit, have an option to display the state of all
displayed PRs

In several places:

* auto-versioning audit table
* auto-versioning audit details
* branch links graph
* branch links table

You can now click a "Load PR statuses" to see the state of all PRs displayed in the page.

> In the "auto-versioning audit details" page, the PR status is already loaded.

Example:

![PR statuses](5.0.19-pr-statuses.png)

#### 5.0.18

* [#1537](https://github.com/nemerosa/ontrack/issues/1537) Wrong location of the deployment error mention

#### 5.0.17

* [#1536](https://github.com/nemerosa/ontrack/issues/1536) Adding more information to the job history tooltip

![Admin jobs history](5.0.17-admin-jobs-history.png)

#### 5.0.16

* [#1533](https://github.com/nemerosa/ontrack/issues/1533) A deployment must be marked as failed (error) if one of its
  workflows fails

#### 5.0.15

* [#1532](https://github.com/nemerosa/ontrack/issues/1532) Storing and displaying the history of job executions

#### 5.0.14

* [#1531](https://github.com/nemerosa/ontrack/issues/1531) Document the metrics for the background jobs
* [#1534](https://github.com/nemerosa/ontrack/issues/1534) Missing metrics in the documentation

A new metric has been added to monitor the duration of the background jobs:
`ontrack_job_duration`

#### 5.0.13

* [#1530](https://github.com/nemerosa/ontrack/issues/1530) Fixed the Prometheus endpoint

#### 5.0.12

* [#1528](https://github.com/nemerosa/ontrack/issues/1528) The search box now focuses on sections having actual results
* [#1529](https://github.com/nemerosa/ontrack/issues/1529) Indexation of commits/issues must not fail for one single
  repository

#### 5.0.8

* [#1524](https://github.com/nemerosa/ontrack/issues/1524) Cannot read properties of undefined (reading 'forEach') in
  some very heavy dependency graphs
* [#1526](https://github.com/nemerosa/ontrack/issues/1526) Searchbox should be aligned to the left
* [#1527](https://github.com/nemerosa/ontrack/issues/1527) Searchbox optimizations

#### 5.0.7

[#1510](https://github.com/nemerosa/ontrack/issues/1510) Alternative way of displaying state of links at branch level
using a table

* When clicking on a branch link, highlighting the consumer and the dependency:

![Branch link node highlight](5.0.7-branch-link-node-highlight.png)

* When clicking on a branch link, highlighting the upstream and downstream dependencies:

![Branch node highlight](5.0.7-branch-node-highlight.png)

* In the branch nodes, there is a button to restrict the graph to the selected branch node and its upstream and
  downstream dependencies:

![Branch node focus](5.0.7-branch-node-focus.png)

* Finally, by clicking on the table button in the bottom right corner:

![Branch graph table button](5.0.7-branch-graph-table-button.png)

you can display the _downstream_ dependencies in a table:

![Branch deps table](5.0.7-branch-deps-tables.png)

You can also filter the table to see only errors:

![Branch deps tables filter](5.0.7-branch-deps-tables-filter.png)

#### 5.0.6

[#1522](https://github.com/nemerosa/ontrack/issues/1522) More details when logging a JSON parsing error for a
configuration.

#### 5.0.5

[#1518](https://github.com/nemerosa/ontrack/issues/1518) In branch dependency graphs, when not using
the last build, the link node is displayed with a different color:

![Branch link colour](5.0.5-branch-link-colour.png)

#### 5.0.4

* [#1517](https://github.com/nemerosa/ontrack/issues/1517) GraphQL semantic changelog always returns issues

##### 5.0.3

Semantic changelogs based on [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) are now supported.

See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html)
for more information.

##### 5.0.2

The [Jenkins pipeline library](https://github.com/nemerosa/ontrack-jenkins-cli-pipeline) step [
`ontrackCliAutoVersioning`](https://github.com/nemerosa/ontrack-jenkins-cli-pipeline/blob/main/vars/ontrackCliAutoVersioning.md)
has been adapted in its last version to use the same
configuration properties as for the [CLI](https://github.com/nemerosa/ontrack-cli),
the [CI config](https://docs.yontrack.com/yontrack/ref/latest/content/configuration/ci-config.html), etc. Old property
names are still supported for backward compatibility but will be removed in a future version (V6).

In order for these old property names to work, your Yontrack version must be at least 5.0.2.

> In any case, while `ontrackCliAutoVersioning` will keep being supported, we encourage its replacement by the new
> [`ontrackCliCiConfig`](https://github.com/nemerosa/ontrack-jenkins-cli-pipeline/blob/main/vars/ontrackCliCIConfig.md)
> step.

##### 5.0.1

A single auto-versioning configuration can now be disabled using the `disabled` flag. For example:

```yaml
autoVersioning:
  configurations:
    - sourceProject: ontrack
      sourceBranch: main
      sourcePromotion: RELEASE
      # ...
      disabled: true
```

Of course, if not provided, its default value is `false`.
