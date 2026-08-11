# V5 release notes

## V5 content

See [V5 changes](v5-changes).

## Migration from V4

See [V5 migration](v5-migration).

## Changelog

### 5.1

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
