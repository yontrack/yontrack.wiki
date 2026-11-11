# Release 6.0.1

6.0.1 stops an auto-versioning order from running for a promotion which was revoked while it
waited, and documents the audit trail commands of the Yontrack CLI 6.0.0.

## An auto-versioning order is aborted when its promotion is gone

An auto-versioning order is not always processed as soon as it is created: with a `cronSchedule`,
it waits in the `PENDING_SCHEDULE` state until the schedule is reached, and any order waits in the
queue for its turn. When the promotion which triggered it was deleted in the meantime — by hand,
or revoked by `autoRevoke` because one of its validations failed — the order used to start anyway.
It created the upgrade branch, then failed with `Promotion run ID not found` as soon as a pull
request title or body template read the promotion, and ended in `ERROR`. Without such a template,
it went on and opened a pull request for a promotion which no longer existed.

The order now checks its promotion before anything else. When the promotion is gone, the order ends
in the `PROCESSING_ABORTED` state, its audit entry saying `Source promotion run has been deleted`,
and no upgrade branch nor pull request is created. There is nothing to configure.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#scheduling).

## Documentation

* The audit trail documentation used to send CI to the REST API to attach evidence, the CLI
  commands being still to come. It now covers those of the Yontrack CLI 6.0.0:
  `yontrack validate … --evidence <file>` validates a build and attaches its evidence in one step,
  and fails when an evidence cannot be attached, unless `--evidence-optional` is given;
  `yontrack audit-trail verify <file>` verifies an exported trail offline, and exits with a
  non-zero code when its chain is broken or an endorsement is invalid. The page also shows how a
  pipeline verifies a trail on the server with `yontrack graphql`, and how to check the files of an
  evidence archive against its trail. See
  [uploading evidence](https://docs.yontrack.com/yontrack/ref/latest/content/audit-trail/index.html#cli)
  and
  [verifying a trail offline](https://docs.yontrack.com/yontrack/ref/latest/content/audit-trail/index.html#with-the-cli).
* The readiness of a build, failed and backdated deployments, the scorecard and the estates used to
  be scripted in their documentation with a Kotlin client which is not published. Their examples
  now use the Yontrack CLI — `yontrack build readiness`, `yontrack slot pipeline fail` and its
  `--date` option — and `yontrack graphql` for the rest. See
  [readiness](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#reading-it),
  [failed deployments](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#failed-deployments),
  [backdating deployments](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#backdating-deployments),
  the [scorecard API](https://docs.yontrack.com/yontrack/ref/latest/content/scorecard/scorecard.html#api)
  and the [estates API](https://docs.yontrack.com/yontrack/ref/latest/content/scorecard/estates.html#api).
