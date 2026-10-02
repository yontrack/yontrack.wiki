# Release 5.5.7

5.5.7 follows a dispatched GitHub workflow from the run GitHub returns instead of searching for it,
links the auto-versioning notifications to their audit entry, and takes the issues of a change log
from the subject and trailers of its commits only.

## GitHub workflows are followed from the run GitHub returns

The auto-versioning GitHub post-processing and the GitHub workflow notifications used to start a
workflow without knowing which run it created, since GitHub did not say. Yontrack passed a unique
`id` input to the workflow, which had to upload it as an `inputs-<id>.properties` artifact, then
listed the runs of the repository and their artifacts, again and again, until it found that `id`.
This search could take minutes, or not find the run in time and fail the request.

GitHub now returns the run in its answer to the dispatch, and Yontrack asks for it and follows that
run straight away, with no search. On a GitHub which does not know this option, an older GitHub
Enterprise Server for example, the dispatch is made again without it, and the run is searched for
through the `id` input as before. Each attempt of this search is now logged.

Nothing has to change in existing workflows: the `id` input is still sent by default. A new
_Send workflow ID_ switch on the GitHub configuration — `workflowSendId` in the GraphQL API,
`workflow-send-id` in CasC — sets whether it is sent, and the auto-versioning post-processing and
the GitHub workflow notification can override it with their own `sendId` field:

```yaml
postProcessing: github
postProcessingConfig:
  dockerImage: openjdk:21
  dockerCommand: ./gradlew resolveAndLockAll --write-locks
  commitMessage: Resolving the dependency locks
  sendId: false
```

A workflow which does not declare the `id` input, and no longer uploads the artifact, needs the
`id` input not to be sent.

> GitHub rejects a dispatch whose inputs do not match the inputs the workflow declares: the `id`
> input must be declared if and only if it is sent. Without it, a run which GitHub does not return
> cannot be searched for, and the dispatch fails — turn it off only on a GitHub returning the run.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/start/configuration/github.html#dispatching-workflows),
> and its parts on the
> [auto-versioning post-processing](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/github.html#workflow-id)
> and the
> [notifications](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/github-workflow.html#workflow-id).

## Auto-versioning notifications link to their audit entry

A notification of an auto-versioning request linked to the target and source projects, to the pull
request, and to the failing workflow run of a post-processing, but not to the request itself:
finding it meant searching the audit log for it.

The default messages of the five auto-versioning events — `auto-versioning-success`,
`auto-versioning-error`, `auto-versioning-rejected`, `auto-versioning-post-processing-error` and
`auto-versioning-pr-merge-timeout-error` — now end with an _Auto-versioning audit_ link, leading to
the detail page of the request.

A subscription with its own template is unchanged. The link is available to it through the new
`AUDIT_NAME` and `AUDIT_LINK` values, the way the default messages use them:

```
${#.link?text=AUDIT_NAME&href=AUDIT_LINK}
```

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#notifications).

## The issues of a commit come from its subject and trailers

The issues of a change log used to be every issue key found anywhere in the message of its commits.
A body mentioning an earlier issue — "the rework of #1236" — or another repository —
`owner/repo#673` — put that issue in the change log, although no work had been done on it.

A commit now names its issues in two places only: its subject, and its trailer lines — any body line
starting, in any case and with or without a colon, with `close`, `closes`, `closed`, `fix`, `fixes`,
`fixed`, `resolve`, `resolves`, `resolved`, `ref`, `refs`, `references`, `related`, `issue`,
`issues` or `jira-ticket`. The rest of the body is ignored:

```
#12 Search owners by phone number

The search used to ignore the phone numbers, see the discussion in #10.

Closes #12, #13
Refs: ABC-1 ABC-2
```

This commit names `#12`, `#13`, `ABC-1` and `ABC-2`, and not `#10`. The rule is fixed, with no
setting, and applies wherever the issues of a change log are used: the change log page, the issue
export, templates, notifications, auto-versioning, the GraphQL API, and the search for issues in
the commits of a project.

The keys themselves are read more strictly:

* for GitHub and GitLab, a `#123` is no longer an issue of the repository when it is part of a
  reference to another repository (`owner/repo#123`), a URL or an HTML entity (`&#39;`), or when a
  letter or an underscore follows it (`#123abc`)
* for Jira, two keys separated by a comma alone, as in `ABC-1,ABC-2`, are now both found, where the
  second one used to be missed

> Change logs are computed when they are displayed, so the change logs of past releases change too:
> an issue only mentioned in the body of a commit disappears from them. The issues the search finds
> in the commits of a project are replaced at the next full indexation of these commits.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html#issues-of-a-commit).

## No more `Bad credentials` while waiting for a GitHub workflow run

With a GitHub App, the token Yontrack uses is valid for one hour and renewed when it expires. The
search for the run of a dispatched workflow — for an auto-versioning post-processing or a
notification — used to keep the token it had at the start: when the token was renewed during the
search, every later attempt failed with `401 Bad credentials`, and the request failed with it. The
current token is now read on every call to GitHub.
