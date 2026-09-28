# Release 5.5.5

5.5.5 notifies every failure of an auto-versioning post-processing again, and can retry
automatically the requests whose GitHub post-processing fails on a transient error.

## Automatic retries of auto-versioning on transient GitHub failures

An auto-versioning request using the GitHub post-processing used to fail on the first glitch on
the GitHub side: a single `503` on the call starting the workflow, or a run which GitHub was too
slow to list for Yontrack to find it in time. The only way out was to open the request in the
audit log and click _Reschedule_.

The call starting the workflow is now made up to three times in a row, waiting 2 then 4 seconds,
when GitHub answers with a `502`, `503` or `504`, or cannot be reached. This applies to everyone,
with no configuration. A `4xx` is not retried.

On top of this, the whole request can now be retried automatically when its post-processing fails
on one of these transient errors — the call still failing after its three attempts, or the run not
being found in time. This is off by default. It is enabled in _System_ > _Settings_ >
_Auto-versioning_, by setting _Automatic retries_ to the maximum number of retries, and
_Automatic retry delay_ to the minutes to wait before each of them:

```yaml
ontrack:
  config:
    settings:
      auto-versioning:
        retryMaxCount: 3
        retryDelayMinutes: 5
```

A request failing on a transient error is then recorded in the `ERROR` state, and a new request
is created for the same version, in the `PENDING_SCHEDULE` state. It starts on the first run of the
scheduling job after the delay — every 30 minutes by default — so the actual wait is often longer
than the delay. No error notification is sent while a retry is pending: only the final failure is
notified, and its message says how many automatic retries were attempted.

Any other failure is final and is not retried: a workflow run which completes without success, a
run which does not complete in time, a missing file, a wrong configuration. Neither is a request
run by a workflow node, which fails the node straight away. A pending retry is an ordinary
request, which a newer request for the same source and target cancels.

The detail page of a request shows where it stands in the chain — _Automatic retry 2/3 of_ the
previous request — and links forward to its retry. A request rescheduled by hand shows _Manually
rescheduled from_ the original one, and starts with a fresh count of automatic retries, as the
confirmation now shown by the _Reschedule_ button says.

Two metrics count the retries, tagged by `sourceProject`, `targetProject` and `targetBranch`:
`ontrack_extension_auto_versioning_retry_scheduled_count` for the retries being scheduled, and
`ontrack_extension_auto_versioning_retry_exhausted_count` for the requests failing after all their
automatic retries.

> GitHub may answer with an error after having started the workflow, in which case retrying the
> call starts it a second time. In the same way, a run which Yontrack could not find in time may
> still complete later and push to the upgrade branch while the automatic retry recreates it. The
> delay before a retry makes this unlikely.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#automatic-retries)
> and its
> [GitHub part](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/github.html#transient-failures).

## Post-processing failures are notified again

A failure of the post-processing of an auto-versioning request used to send no notification at
all, whatever the post-processing — GitHub, Jenkins, GitLab or Bitbucket Cloud. The request was
marked in error in the audit log, but a subscription to `auto-versioning-post-processing-error`,
or to the `ERROR` scope of an auto-versioning configuration, stayed silent. This had been the case
since 4.10.0.

Such a failure now sends `auto-versioning-post-processing-error`, with the link to the job or
workflow run which failed. For GitHub, this covers any failure once the workflow run has been
launched: the run completing without success, the wait timing out, or an error while following
it. A GitHub failure before any run exists — a missing configuration, the workflow failing to
start — has no run to link to, and sends `auto-versioning-error` instead.

> After the upgrade, subscriptions to these events start receiving the post-processing failures
> they never received so far.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#notifications).

## Singular in the auto promotion summary

The summary of the _Auto promotion conditions_, introduced in 5.5.4, always used the plural, as in
`1/1 promotions granted`. The noun now agrees with the total: `1/1 promotion granted`,
`0/1 validation passed`, `2/3 validations passed`.
