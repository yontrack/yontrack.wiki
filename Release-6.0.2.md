# Release 6.0.2

6.0.2 calls HTTP APIs from notifications — to start a deployment and wait for it to finish — and
promotes all the builds a build links to in one notification. Accounts and groups may hold several
roles, managed on a new project permissions page, and the auto-versioning operations now check
permissions. The backend image mitigates CVE-2026-114938.

> **This release needs attention on upgrade.** It changes what some permission mutations and CasC
> entries do, restricts the auto-versioning operations, and makes the `yontrack-promotion`
> notification fail on a blank target. Read [Roles add up](#roles-add-up),
> [Auto-versioning operations require permissions](#auto-versioning-operations-require-permissions)
> and
> [A promotion notification fails on a blank target](#a-promotion-notification-fails-on-a-blank-target)
> before upgrading.

## Calling an HTTP API from a notification

A notification could push its event to a listener with the `webhook` channel, which sends the
whole event and ignores the answer, or start a Jenkins job or a GitHub, GitLab or Bitbucket
pipeline. Calling any other API — a deployment tool, an inventory — needed a pipeline in between.

The new `http` channel, _HTTP call_, sends one `GET`, `POST` or `PUT` to an API. Its path, the
values of its headers and the strings of its JSON body are templates, rendered from the event:

```yaml
channel: http
channelConfig:
  config: deployments
  method: POST
  path: /deployments
  body:
    project: "${project}"
    version: "${build}"
  successCondition: "response.body.status == 'SUCCEEDED'"
  failureCondition: "response.body.status == 'FAILED'"
  statusUrl: "response.headers['location']"
  timeoutSeconds: 600
```

A `2xx` response is a success, and any other status an error, redirects included: Yontrack never
follows one. With a success condition, the call waits. The conditions are
[CEL](https://cel.dev) expressions over the status, the headers and the JSON body of the response;
while neither holds, the status URL is polled with `GET`, every `intervalSeconds`, until
`timeoutSeconds`. The initial `POST` or `PUT` is sent once. The output of the notification keeps the
last response, without any secret, and the next nodes of a workflow can read it:
`${workflow.deploy?path=result.body.id}` for a node named `deploy`.

![The configuration of an HTTP call: a `POST` with a templated body, its success and failure conditions, its status URL and its polling](6.0.2-http-call-configuration.png)

![The output of the same call: the deployment succeeded after 4 attempts, its status URL polled with `GET`](6.0.2-http-call-output.png)

Every call goes through an _HTTP configuration_: a base URL and an authentication — `none`,
`basic`, `bearer` or `header` — managed by the administrators in the user menu, _Configurations_ >
_HTTP configurations_, or in CasC under `ontrack.config.http`. Their list is the list of the hosts
Yontrack may call. A path which leaves the base URL once rendered is refused, and the credentials
come from the configuration only, never from the headers of a subscription. The configuration of a
subscription shows the absolute URL it calls. The _HTTP notifications_ settings cap the wait
(`maxTimeoutSeconds`, 3600 by default), the size of the response which is read
(`maxResponseBytes`, 65536) and the time of each request (`requestTimeoutSeconds`, 30).

To try the channel without any deployment tool, a mock deployment API can be enabled on a test
instance with the `ontrack.config.extension.notifications.http.mock.enabled` property. It is
disabled by default, and answers without authentication where it is enabled.

> A waiting call holds a consumer of the notification queue for up to its timeout, and a restart of
> Yontrack during the wait sends the initial request again, `POST` and `PUT` included: make the API
> safe for it, with an idempotency key for example. In a workflow, set the `timeout` of the node,
> 300 seconds by default, above the `timeoutSeconds` of the call.

> See the documentation of the
> [HTTP call](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/http.html)
> and of the
> [HTTP configurations](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/http-configuration.html).

## Promoting every build a build links to

The `yontrack-promotion` channel promotes one build, usually found with a template such as
`${build.linked?project=B}`, which reads the unqualified link only. An aggregate build linked to
`B -> 1.2`, `B[moduleX] -> 1.3` and `B[moduleY] -> 1.4` could not have its qualified links
promoted: the qualifiers change from build to build, and a workflow cannot have a node per
qualifier.

The new `yontrack-dependencies-promotion` channel promotes the builds directly linked from the
build of the event, qualified or not. Two optional regular expressions, which must match whole,
filter them by `project` and by `qualifier`:

```yaml
channel: yontrack-dependencies-promotion
channelConfig:
  project: "B|C"
  qualifier: "module.*"
  promotion: GOLD
  waitForPromotion: true
  waitForPromotionTimeout: 10m
```

A build which already has the promotion is skipped, so running the notification again is safe, and
two builds promoting each other do not loop. Every build is attempted and nothing is rolled back:
when one fails — the promotion level does not exist on its branch, or a promotion check refuses
it — the notification ends in error, listing the failures, and running it again retries only what
is missing. Its output lists every build as `PROMOTED`, `SKIPPED` or `FAILED`. With
`waitForPromotion`, it waits for the notifications of the promotion runs it created, not of the
builds it skipped; in a workflow, set the `timeout` of the node, 5 minutes by default, above
`waitForPromotionTimeout`.

> The promotions are made with administrator rights, as with `yontrack-promotion`: whoever can edit
> a subscription or a workflow on the source project can promote the builds it links to in other
> projects, without any right on them.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/yontrack-dependencies-promotion.html).

## Roles add up

An account or a group used to hold at most one global role, and at most one role on a project:
saving a role replaced the one it had. A group which had to comment on the validation runs of a
project and do something more there needed a second group.

An account or a group may now hold several global roles, and several roles on the same project.
What it may do is the union of all of them, as it already was across the groups of an account, and
no role takes a right away. The _Global permissions_ page lists each account and group once, with
all its roles: adding a role keeps the others, and each role is removed on its own.

In GraphQL, `grantGlobalRoleToAccount` and `grantGlobalRoleToAccountGroup` add a global role
instead of replacing the one the target held, and `revokeGlobalRoleFromAccount` and
`revokeGlobalRoleFromAccountGroup` remove one. Project roles are granted and revoked one at a time
with `grantProjectRoleToAccount`, `grantProjectRoleToAccountGroup`, `revokeProjectRoleFromAccount`
and `revokeProjectRoleFromAccountGroup`. `Account.globalRoles` and `AccountGroup.globalRoles` list
the global roles, and `authorizedProjects` lists one entry per project and role.

In CasC, the format does not change: two roles are two entries. Every group listed in
`group-permissions`, and every group and project listed in `project-permissions`, gets exactly the
listed roles — the missing ones are granted, the others revoked. A group, or a group and project,
which CasC does not list keeps its roles.

```yaml
ontrack:
  admin:
    project-permissions:
      - group: Developers
        role: PARTICIPANT
        projects: [yontrack, yontrack-cli]
      - group: Developers
        role: AUTO_VERSIONING_CONTROLLER
        projects: [yontrack]
```

_Developers_ holds `PARTICIPANT` and `AUTO_VERSIONING_CONTROLLER` on `yontrack`, and `PARTICIPANT`
only on `yontrack-cli`.

> **Check your CasC and your API clients before upgrading.** A group listed twice for the same
> project, or twice in `group-permissions`, used to keep the role of its last entry only; it now
> gets both. A client which changed a global role with `grantGlobalRoleTo…` now adds one, and must
> revoke the old one. The REST endpoints under `/rest/accounts/permissions` keep their old
> behaviour: saving a permission there replaces **all** the roles of the account or the group,
> those granted in the UI, in GraphQL or in CasC included.

The REST endpoints under `/rest/accounts/permissions`, reads included, the
`deleteGlobalRoleFromAccount` and `deleteGlobalRoleFromAccountGroup` mutations, which remove every
global role, and the `Account.globalRole` and `AccountGroup.globalRole` fields, which return only
the first role, are deprecated. They keep working in every 6.x release, are counted by
`ontrack_deprecated_usage_total`, and are removed in 7.0.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/roles.html#roles-add-up)
> and the
> [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#roles-add-up).

## Project permissions are managed in the UI

The roles of a project could only be granted through the REST API or CasC: the UI had no page for
them.

The project page has a _Permissions_ command, shown to the users who may manage the permissions of
the project — its owners, the _Automation_ accounts and the administrators. It opens a page listing
each account and group which holds a role on the project, its roles as tags, each removed on its
own. _Add permission_ picks an account or a group, then one or more roles. The page is part of the
desktop UI; on a phone, the mobile UI offers to open it there.

![The _Permissions_ page of a project: the _Release engineers_ group holds _Participant_ and _Auto-versioning controller_](6.0.2-project-permissions.png)

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/security/roles.html#project-roles).

## Auto-versioning operations require permissions

The auto-versioning operations used to check no permission: any authenticated user could
reschedule any request, even on a project they could not see, or purge all the audit entries, and
every user saw the requests of all the projects.

They are now checked, an operation on a request on its **target** project:

* **rescheduling a request** needs a new function, `AutoVersioningReschedule`. It is held by the new
  project role `AUTO_VERSIONING_CONTROLLER` (_Auto-versioning controller_), the new global role
  `GLOBAL_AUTO_VERSIONING_CONTROLLER` (_Global auto-versioning controller_), the project owners and
  project managers, the `AUTOMATION` global role and the administrators — not by the participants,
  and never by the agents or the read-only tokens. The _Reschedule_ button is shown only to the
  users who may use it
* **running an auto-versioning check** on a build — `checkAutoVersioning`,
  `POST /extension/auto-versioning/build/{buildId}/check`, or `autoVersioningCheck` in the CI
  config — needs `ValidationRunCreate` on the project of the build, even when there is nothing to
  check
* **scheduling the due requests on demand**, **cleaning up** and **purging the audit entries** are
  for the administrators. The background jobs which do the same run as before
* **reading the requests** — the audit pages, the `autoVersioningAuditEntries` and
  `autoVersioningAuditEntry` queries, their counts, and `GET /extension/auto-versioning/stats` —
  shows only the requests whose target project the user can see. A user who sees all the projects
  sees no change

> **Before upgrading**, grant `AUTO_VERSIONING_CONTROLLER` on their target projects, or
> `GLOBAL_AUTO_VERSIONING_CONTROLLER`, to the users, groups and CI accounts which reschedule
> requests without being owners or project managers — on top of the roles they hold, since
> [roles add up](#roles-add-up). A CI account running the checks needs `CONTROLLER` or `AUTOMATION`,
> or `VALIDATION_MANAGER` on the checked projects.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#permissions).

## A promotion notification fails on a blank target

The `project`, `branch` and `build` of the `yontrack-promotion` channel are templates. One which
rendered blank used to be treated as if it was not configured, and the entity of the event was used
instead: a `${build.linked?project=B}` whose link was absent promoted the build of the event
itself, which could start its own workflow again.

A field which is configured and renders blank now ends the notification in error, naming the field,
and nothing is promoted. A field which is absent or blank in the configuration still uses the
entity of the event.

With `waitForPromotion`, the channel waits for the notifications of the promotion run it creates.
A failed notification on most channels used to go unseen, and the wait ended successfully. Any
failed notification now ends the wait in error.

> A `yontrack-promotion` notification whose target can render blank — typically because a build
> link is not always there — now fails, and its workflow node with it. One using `waitForPromotion`
> fails when a notification of its promotion level fails: fix that notification, or remove
> `waitForPromotion` if its outcome does not matter.

> See the
> [migration guide](https://docs.yontrack.com/yontrack/ref/latest/content/appendix/migration-to-v6.html#promotion-notifications-fail-on-a-blank-target).

## CVE-2026-114938 is mitigated in the backend image

[CVE-2026-114938](https://openjdk.org/groups/vulnerability/advisories/2026-11-17) is a heap
overflow in the Base64 decoding of the JDK, on x86-64 CPUs with AVX-512 VBMI. The JDK which fixes
it, 25.0.5.1, is not yet published as the base image of the backend, so rebuilding the image did
not fix it.

The backend image now starts its JVM with `-XX:-UseBASE64Intrinsics`, the mitigation given for this
CVE. Every deployment of the image gets it, with nothing to configure.

## Fixes

* [#2170](https://github.com/yontrack/yontrack/issues/2170) the list of the global permissions —
  the `globalPermissions` query and `GET /rest/accounts/permissions/globals` — could be read by any
  signed-in user. It now lists the accounts to the holders of `AccountManagement`, the groups to the
  holders of `AccountGroupManagement`, and is refused to anybody holding neither
* [#2170](https://github.com/yontrack/yontrack/issues/2170) saving a permission with an unknown role
  through the REST endpoints used to delete every role of the account or the group, then store the
  unknown role. It is now refused, and the roles are left in place
