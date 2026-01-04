V5 changes
==========

# Quick links to the main new features

* [Authentication changes](#authentication-changes)
* [CI config](#ci-config)
* [Auto-versioning scheduling & rescheduling](#auto-versioning-changes)
* [GitHub Actions workflows notifications](#github-workflow-notifications)
* [Search box revisited](#search-box)
* [YAML Path](#yaml-path)
* [Display URLs](#display-urls)
* [Revisited documentation](#documentation)

# Name change

Ontrack has become Yontrack. This changes reflects a more profound transformation, especially when it comes to support
the ever changing landscape of software delivery.

# Licensing changes

The licensing implementation in Yontrack has changed and now has only the following modes:

* Development mode (when you build & deploy Yontrack yourself) - unlimited, all features enabled
* Evaluation mode (when you deploy the public and free version of Yontrack) - limited to 10 projects, no extra features
* Licensed mode (when you have bought a license) - no limits or depending on your license, features included or not.

> See the [Helm chart documentation](https://github.com/nemerosa/ontrack-chart) for the activation of a license when
> deploying Yontrack.

# Authentication changes

Yontrack now delegates all its authentication to an external IdP (Identity Provider) using OpenID. This has been done to
stop using custom security layers in Yontrack and rely on tools dedicated to this purpose.

By default, the [Helm chart of Yontrack](https://github.com/nemerosa/ontrack-chart) comes with a Keycloak instance
configured for username/password authentication: it allows the registration of users & comes with default admin/admin
credentials.

This Keycloak instance can be configured for delegation to external IdP (LDAP for example), but can be replaced
altogether by your own IdP (Okta, Auth0, or any other OIDC compliant IdP).

This brings more security, of course, by completely externalising the way the security is managed in Yontrack. But also,
and not exhaustively:

* Configurable timeouts for the sessions - those were strictly limited to 30 minutes before V5
* Sessionless API calls using API tokens - better performance
* Optimised checks of security in the Yontrack backend, leading to overall better performance

> See [V5 authentication changes](v5-authentication-changes) for more details.

# CI Config

This is a major new feature in Yontrack, simplifying the way Yontrack components (projects, builds, etc.)  are
configured from CI engines.

See the [details of this feature](v5-feature-ci-ingestion.md) for more information.

# Auto-versioning changes

The auto-versioning has been completely reworked in V5 and this has allowed the addition of additional features:

* auto-versioning can now be configured to run on a schedule based on a cron expression - for example, you can configure
  your auto-versioning to run at night instead of immediately after a build is promoted
* auto-versioning requests can now be rescheduled. This avoids going through another promotion. You just go to the
  auto-versioning details for the request and click on the "Reschedule" button
* throttling of auto-versioning is now explicitly visible ("throttled" requests instead of "processing cancelled")

> See the [Yontrack documentation](https://docs.yontrack.com) for more details.

## YAML Path

In the auto-versioning configuration, when you want to target a field in a YAML file, you can now use
the [JSON Path](https://goessner.net/articles/JsonPath/) syntax instead of using the (still supported but heavy) Spring
EL syntax.

You set `targetPropertyType` to `yaml-path` and put a JSON path expression in the `targetProperty` parameter.

Example, given the following YAML file:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: yontrack
  namespace: argocd
spec:
  project: yontrack-production-eu
  sources:
    - repoURL: https://github.com/yontrack/yontrack
      targetRevision: main
      ref: values
    - repoURL: registry/yontrack
      chart: yontrack-saas
      targetRevision: 1.0.2
```

You can refer to the `targetRevision` field using:

```yaml
targetPropertyType: yaml-path
targetProperty: '$.spec.sources[1].targetRevision'
```

# Legacy UI is gone

The legacy UI has been replaced by the Next UI, which was still in experimental state in V4.

The Next UI is now the unique UI of Yontrack.

> In case some elements were available in the legacy UI and are no longer available in V5, please contact the support.

# UI changes

## Search box

The search box has been completely reworked: it now presents the results
directly under the search box, instead of being presented in a separate
page. The results are also grouped per type:

![Search box](v5-changes-search-box.png)

This search now also replaces the "project search" box which was previously
available in the home page.

## Display URLs

When creating integration with Yontrack, you can now use _display URLs_ to
provide a link to projects, branches and builds in Yontrack.

| Entity  | URL                                                                                  |
|---------|--------------------------------------------------------------------------------------|
| Project | `<your instance>/display/project/<project name>`                                     |
| Branch  | `<your instance>/display/branch/<project name>/<branch name>`                        |
| Build   | `<your instance>/display/build/<project name>/<branch name>/<build name or release>` |

## Widgets

### Warning option for the branch status widget

The _Branch statuses_ widget has now an option to display warnings when some promotions or validations have not been
granted for a given amount of time. This is optional and each promotion & validation can be configured individually.

![v5-changes-branch-statuses-warnings](v5-changes-branch-statuses-warnings.png)

### All projects widget

The _All projects_ widget has been added. It displays a simple view of all projects in Yontrack, using pagination and
filtering.

# GraphQL changes

Besides the elements that were already deprecated in V4 and have been removed in V5 (
see [GraphQL API changes](#graphql-api-changes) below), there are a few notable changes in the way GraphQL is handled.

The GraphQL endpoint is at `<your instance>/graphql`.

You can authenticate using:

* An OAuth2 token if your IdP allows them
* An API token managed in Yontrack

The Yontrack UI still offers access to GraphiQL (from the user menu) to experiment with the API.

Two actuator endpoints are exposed to render the GraphQL schema:

* `:8800/manage/graphql` - GraphQL schema (MIME type `application/graphql-schema`)
* `:8800/manage/graphql-json` - GraphQL JSON schema (suitable for clients like Apollo, MIME type `application/json`)

# Change logs

While getting change logs using the UI has not changed, the API to get them has fundamentally been reworked.

All `gitChangeLog` fields in the GraphQL API were deprecated in V4 and have been removed in V5.

The `scmChangeLog` field must be used instead. For example:

```graphql
{
    scmChangeLog(from: 9971, to: 10112) {
        commits {
            annotatedMessage
            commit {
                author
                timestamp
            }
        }
        issues {
            issues {
                displayKey
                summary
            }
        }
    }
}
```

> Note that many other fields are available.

# SCM catalog is disabled by default

The SCM catalog is now disabled by default. In case you need it, you can reactivate it using the
`ontrack.config.extension.scm.catalog.enabled` property or
`ONTRACK_CONFIG_EXTENSION_SCM_CATALOG_ENABLED` environment variable.

# Git pull requests are not supported by default

The support for pull requests in Yontrack has been removed by default.
If you need them, you can reactivate them using the `ontrack.config.extension.git.pullRequests.enabled` property or
`ONTRACK_CONFIG_EXTENSION_GIT_PULL_REQUESTS_ENABLED` environment variable.

> It’s possible, but not planned yet, that the way that pull requests are dealt with by Yontrack could be revisited in
> the future. Feedback on this is welcome!

# Search of meta-information has been removed

Searching builds, branches, projects, etc. based on their meta-information has been removed from the general text-based
search.

It remains available through dedicated queries.

# GitHub workflow notifications

It's now possible to configure notifications to trigger GitHub Actions workflows on events. They can be launched with
any parameters, in synchronous or asynchronous mode.

> See
>
the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/github-workflow.html)
> for more details.

# Environments

Environments and slots can now be defined using the new [CI config](#ci-config) feature, instead of CasC only. This
offers more flexibility and less maintenance.

See
the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#configuration)
for more details.

# Dependency changes

* The base image of Yontrack is now based on Java 21 LTS
* Postgres version has been upgraded from 15 to 17. See [migration notes](v5-migration) for possible impacts.
* Rabbit MQ has been upgraded from 3.13.7 to 4.1.3 - no migration needed
* Elasticsearch version has been upgraded from 7.17.3 to 9.2.0 - See [migration notes](v5-migration) for possible
  impacts.

# Documentation

The Yontrack documentation has been completely reworked, in terms of content as well as accessibility.

It is now available at [https://docs.yontrack.com](https://docs.yontrack.com).

Most pages include an "Edit this page" icon linking to GitHub, so you can propose changes via a pull request.

# Operations

## Application configuration

Removals:

* `ONTRACK_CONFIG_UI_ENABLED` has been removed (always true)
* `ONTRACK_CONFIG_UI_URI` has been removed (always points to the root URL defined by `ONTRACK_CONFIG_URL`)
* `ONTRACK_EXTENSION_AUTO_VERSIONING_QUEUE_ASYNC` is not used any longer
* `ONTRACK_EXTENSION_AUTO_VERSIONING_QUEUE_PROJECTS` is not used any longer
* `ONTRACK_CONFIG_EXTENSION_NOTIFICATIONS_PROCESSING_QUEUE_ASYNC` is not used any longer
* `ONTRACK_CONFIG_EXTENSION_NOTIFICATIONS_PROCESSING_QUEUE_CONCURRENCY` is not used any longer

Additions:

* `ONTRACK_CONFIG_EXTENSION_NOTIFICATIONS_PROCESSING_QUEUE_LISTENER_QUEUES` defaults to `5` and is used to configure the
  number of queues used by the notification listening queue.

* `ONTRACK_CONFIG_EXTENSION_NOTIFICATIONS_PROCESSING_QUEUE_PROCESSING_QUEUES` defaults to `5` and is used to configure
  the number of queues used by the notification processing queue.

## Casc changes

* `group-mappings` syntax has changed. Each item has only two attributes:
    * `idp` - the name of the group as provided by the IdP
    * `group` - the name of the group in Yontrack

* `main-build-links` settings have been removed.

## Removal of application logs

In V4, Yontrack was storing error logs internally, and these were accessible through endpoints like `/rest/admin/logs`.
These have been removed.

Error logs, like any other logs, must now be retrieved through operational logs output by Yontrack as JSON.

## Metrics

Following metrics have been added:

* Getting timing information about getting SCM branch info about a commit:
    * ontrack_extension_scm_branch_info_branches - when getting some information about a commit, how does it take to
      find the associated branches
    * ontrack_extension_scm_branch_info_index - given the list of branches, how long does it take to get the list of
      corresponding Yontrack branches
    * ontrack_extension_scm_branch_info_build - given an indexed branch, how long does it take to find the earliest
      build after the commit
    * ontrack_extension_scm_branch_info_promotions - given a build, how long does it take to find its promotions
* GitHub
    * ontrack_extension_github_ratelimit_search_exceeded - count of times the search API rate limit has been exceeded
* CI configuration
    * ontrack_extension_config_project_duration - time to configure a project
    * ontrack_extension_config_branch_duration - time to configure a branch
    * ontrack_extension_config_build_duration - time to configure a build
    * ontrack_extension_config_project_count - number of configured projects
    * ontrack_extension_config_branch_count - number of configured branches
    * ontrack_extension_config_build_count - number of configured builds
* Casc
    * ontrack_extension_casc_error_count - number of errors when loading Casc
    * ontrack_extension_casc_loading_time - time to load Casc

## Background jobs

Following jobs have been added:

* removing all search indexes - once done, the administrator can launch the “all indexations” job to restore all indexes
* SCM Build Commit Indexation - indexing the commits associated with the builds
* SCM Build Commit Index Cleanup - clearing the indexing of the commits associated with the builds

## Webhooks

Webhook management is available in the UI only if webhooks are enabled.

# Deprecations and removals

## Deprecations in V5

The functions below have not been ported to V5. Their migration is still possible but on hold, waiting for some
confirmation that they are used.

# Git remote repositories deprecated

Only Git repositories accessible through an API (GitHub, Bitbucket Server/Cloud, GitLab, etc.) are supported. Raw Git
repositories are no longer supported and will be removed in V6.

### Combined issue service

This extension was used to allow some projects to use several ticketing engines together (like Jira and GitHub issues,
for example).

#### Indicators

This extension is used to collect data from some external systems or from Yontrack itself. This data is used to create
quality reports & portfolios.

## Removed features in V5

### Main links

Main links properties & settings have been removed.

### LDAP extension

Any authentication through LDAP now needs to be configured at the Keycloak level.

> See [V5 authentication changes](v5-authentication-changes) for more details.

### OIDC extension

Any authentication through OIDC now needs to be configured at the Keycloak level or as a replacement for Keycloak.

> See [V5 authentication changes](v5-authentication-changes) for more details.

### DSL modules

The Groovy DSL modules for Yontrack are gone. They were already not exported any longer to the Maven central repository
in V4, so the impact should be minimal.

Accessing Yontrack is recommended through its GraphQL API or through official ports like the Jenkins pipeline library,
the Yontrack CLI, or GitHub Actions.

# API changes

Elements which were deprecated in V4 have been removed from V5.

## GraphQL API changes

Root queries:

* authenticationSources - removed, not replaced
* accountGroupMappings - removed, replaced by the groupMapping root query
* gitChangeLog - removed, use scmChangeLog
* gitChangeLogByUUID - removed, use scmChangeLog
* indicatorPortfolioOfPortfolios - removed, use indicator views instead
* gitCommitInfo - removed, use scmCommitInfo instead
* gitIssueInfo - removed, use gitIssueInfo instead
* search - the `type` argument is now required (the list of search types can be accessed through the `searchResultTypes`
  query)

Fields:

* AccountGroup.mappings removed, replaced by the groupMapping root query
* Account.name - deprecated, replaced by email
* Account.disabled - removed, not replaced
* Account.locked - removed, not replaced
* Account.authenticationSource - removed, not replaced
* Account.token - removed, use the tokens field instead
* Account.groups - removed, use the User type fields
* Account.contributedGroups - removed, use the User type fields
* Account.providedGroups - removed, use the User type fields
* Branch.buildDiffActions - removed, was used for the legacy UI
* Branch.gitChangeLog - removed, use scmChangeLog
* Build.gitChangeLog - removed, use scmChangeLog
* PromotionLevel.image - removed, was used for the legacy UI
* ValidationStamp.image - removed, was used for the legacy UI
* Project.gitIssueExportFormats - removed, was used for the legacy UI
* Project.gitCommitInfo - removed, was used for the legacy UI - see new Project.scmCommitInfo
* Project.gitIssueInfo - removed, was used for the legacy UI
* IndicatorPortfolio.globalStats - use indicator views instead
* EventSubscriptionPayload.channelConfigText - removed, was used for the legacy UI
* Branch.graph - removed, was used for the legacy UI
* Build.graph - removed, was used for the legacy UI
* Build.usedBy - removed, replaced by usedByQualified
* Build.using - removed, replaced by usingQualified

Mutations:

* createBuiltInAccount - removed, not replaced
* disableAccount - removed, not replaced
* enableAccount - removed, not replaced
* lockAccount - removed, not replaced
* unlockAccount - removed, not replaced
* changePassword - removed, not replaced

### SCMChangeLog.render

Upon getting a `SCMChangeLog`, the `render` field is now available.
It can be used to render the change log with exactly the same options
as for the changelogs in the templating functions.

As well as providing more options than the existing `export` field
(which is kept and not deprecated), the `render` field allows to unify
the rendering of changelogs throughout all your automated processes.

## Rest API changes

The following endpoints have been removed:

* Application logs have been removed
    * /rest/admin/logs
* Git change log replaced by SCM change log
    * GET /extension/git/{projectId}/commit-info/{commit}
    * GET /extension/git/{projectId}/issue-info/{issue}
* Linked to the removal of the legacy UI:
    * GET /rest/structure/project/{projectId}/builds
    * GET /rest/structure/branches/{branchId}/builds/create
    * GET /rest/structure/builds/{buildId}/update
    * GET /rest/structure/builds/{buildId}/signature
    * GET /extension/artifactory/configurations/create
    * GET /extension/artifactory/configurations/update
    * GET /extension/indicators/configurables/{id}/edit
    * GET /extension/indicators/categories/create
    * GET /extension/indicators/categories/{id}/update
    * GET /extension/indicators/portfolios/create
    * GET /extension/indicators/types/create
    * GET /extension/indicators/types/{id}/update
    * GET /extension/indicators/views/create
    * GET /extension/indicators/views/{id}/update
    * GET /rest/accounts/create
    * GET /rest/accounts/{id}/update
    * GET /rest/labels/create
    * GET /rest/labels/{id}/update
    * GET /rest/labels/token
    * GET /rest/admin/predefinedValidationStamps/create
    * GET /rest/admin/predefinedValidationStamps/{id}/update
    * GET /rest/settings
    * GET /rest/user/password
    * GET /rest/structure/builds/{buildId}/validationRuns/create
    * GET /rest/structure/validationRuns/{validationRunId}/status/change
    * GET /rest/validationRunStatuses/{validationRunStatusId}/comment
    * GET /rest/structure/branches/{branchId}/validationStamps/create
    * GET /rest/structure/validationStamps/{validationStampId}/update
    * GET /extension/indicators/project/{projectId}/indicator/{typeId}/update
    * GET /rest/accounts/groups/create
    * GET /rest/accounts/groups/{groupId}/update
    * GET /extension/scm/changeLog/fileFilter/{projectId}/create
    * GET /extension/scm/changeLog/fileFilter/{projectId}/{name}/update
    * GET /rest/structure/projects/{projectId}/branches/create
    * GET /rest/structure/branches/{branchId}/update
    * GET /rest/structure/branches/{branchId}/copy
    * GET /rest/structure/branches/{branchId}/update/bulk
    * GET /rest/structure/branches/{branchId}/clone
    * GET /rest/structure/builds/{buildId}/promotionRun/create
    * GET /rest/branches/{branchId}/filters/forms
    * GET /rest/branches/{branchId}/filters/{name}
    * GET /rest/validation-stamp-filters/branch/{branchId}/create
    * GET /rest/validation-stamp-filters/{validationStampFilterId}/update
    * GET /rest/admin/predefinedPromotionLevels/create
    * GET /rest/admin/predefinedPromotionLevels/{predefinedPromotionLevelId}/update
    * GET /rest/properties/{entityType}/{id}/{propertyTypeName}/edit
    * GET /rest/structure/branches/{branchId}/promotionLevels/create
    * GET /rest/structure/promotionLevels/{promotionLevelId}/update
    * GET /rest/structure/projects/create
    * GET /rest/structure/projects/{projectId}/update
    * GET /rest/structure/projects/{projectId}/clone
    * GET /extension/git/configurations/{name:.*}/update
    * GET /extension/notifications/subscription/*
    * GET /extension/notifications/webhook/create
    * GET /extension/sonarqube/configurations/create
    * GET /extension/sonarqube/configurations/{name:.*}/update
    * GET /extension/tfc/configurations/create
    * GET /extension/tfc/configurations/{name:.*}/update
    * GET /extension/gitlab/configurations/create
    * GET /extension/gitlab/configurations/{name:.*}/update
    * GET /extension/stash/configurations/create
    * GET /extension/stash/configurations/{name:.*}/update
    * GET /extension/jira/configurations/create
    * GET /extension/jira/configurations/{name:.*}/update
    * GET /extension/jenkins/configurations/create
    * GET /extension/jenkins/configurations/{name:.*}/update
    * GET /extension/github/configurations/create
    * GET /extension/github/configurations/{name:.*}/update
    * GET /extension/bitbucket-cloud/configurations/create
    * GET /extension/bitbucket-cloud/configurations/{name:.*}/update
    * GET /rest/structure/project/{projectId}/builds/diff
    * GET /rest/extensions/entity/actions/{entityType}/{id}
    * GET /rest/structure/project/{projectId}/builds/search
    * GET /rest/structure/builds/{buildId}/validationRuns/view
    * GET /rest/structure/branches/{branchId}/validationStamps/view
    * GET /rest/structure/branches/{branchId}/status
    * GET /rest/structure/branches/{branchId}/view
    * GET /rest/structure/branches/{branchId}/view/{filterType:.*}
    * GET /rest/structure/promotionLevels/{promotionLevelId}/runs
    * GET /rest/structure/projects/view
    * GET /rest/structure/projects/{projectId}/view
    * GET /extension/git/changelog
    * GET /extension/git/changelog/export/{projectId}/formats
    * GET /extension/git/changelog/export
    * GET /extension/git/changelog/{uuid}/commits
    * GET /extension/git/changelog/{uuid}/issues
    * GET /extension/git/changelog/{uuid}/issuesIds
    * GET /extension/git/changelog/{uuid}/files
    * GET /extension/git/changelog/diff
    * PUT /rest/admin/predefinedPromotionLevels/reorder
    * POST /rest/admin/predefinedValidationStamps/{predefinedValidationStampId}/image
    * POST /rest/structure/validationStamps/{validationStampId}/image
* Authentication changes
    * POST /rest/accounts/create
    * /rest/user/*
* Misc
    * PUT /extension/indicators/portfolios/global-indicators/update
    * GET /rest/admin/status - use the GraphQL `systemHealth` root query instead

> Prefer using the GraphQL API because of its wider coverage. The Next UI of Yontrack is using exclusively the GraphQL
> API.

> Pagination for REST calls has been removed. There is no plan to get it back. Prefer using GraphQL equivalents.
