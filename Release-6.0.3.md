# Release 6.0.3

6.0.3 runs the auto-versioning post-processing as a Kubernetes Job, in the cluster Yontrack runs
in, with no CI pipeline to write. It draws the validation metrics charts again, and fixes
CVE-2026-102554 in the backend image.

## Auto-versioning post-processing as a Kubernetes Job

The post-processing of an auto-versioning order — regenerating a lock file, running a formatter
after the version bump — used to need a remote pipeline: a GitHub Actions workflow, a Jenkins job,
a GitLab or a Bitbucket Cloud pipeline, which you had to write, host and wire to Yontrack.

The new `kubernetes` post-processing runs your image as a Kubernetes Job, in the cluster Yontrack
runs in. Yontrack supplies what the pipeline used to: the Job clones the upgrade branch, runs your
command at the root of the working copy, then commits every change in one commit and pushes it to
the upgrade branch, before the pull request is created. A command which changes nothing is a
success with no commit; a command which exits with a non-zero code fails the post-processing, and
nothing is pushed.

```yaml
postProcessing: kubernetes
postProcessingConfig:
  dockerImage: eclipse-temurin:21
  dockerCommand: ./gradlew dependencies --write-locks -Pversion="$VERSION"
  secrets:
    - secret: npm-token
      key: token
      env: NPM_TOKEN
  timeoutSeconds: 900
```

`VERSION`, `UPGRADE_BRANCH`, `REPOSITORY_URI`, `PROJECT` and `BRANCH` are always set in the
environment of the command; `env` adds others, whose values are templates. `secrets` exposes one
key of a Kubernetes Secret as one environment variable: the configuration holds the name of the
Secret, never its value. The clone and the push work for GitHub, with a token or an App, GitLab,
Bitbucket Server and Bitbucket Cloud. In the auto-versioning audit, the post-processing shows the
namespace and the name of its Job, and a failure the failing step — `clone`, `run` or `push` — its
exit code or the timeout, and the tail of its logs.

The post-processing is off by default. Whoever deploys Yontrack enables it with
`ontrack.extension.kubernetes.enabled`, and lists the images and the Secrets the auto-versioning
configurations may use:

```yaml
ontrack:
  extension:
    kubernetes:
      enabled: true
      namespace: yontrack-jobs
      allowed:
        images:
          - "eclipse-temurin:*"
        secrets:
          - npm-token
```

These are configuration properties only, with no settings page and no CasC entry. The service
account of Yontrack needs a `Role` in the namespace of the Jobs, given in the documentation: the
Helm chart does not grant it yet.

> Both allow-lists are empty by default, and an empty list denies everything: until
> `allowed.images` is set, every `kubernetes` post-processing fails, naming the property to set.
> Whoever can edit an auto-versioning configuration can then run an allowed image with an allowed
> Secret in your cluster, so keep both lists tight.

> Your command runs with neither the Git directory nor the SCM credentials, so no `git` command
> works in it, and as a non-root user: an image which only works as root fails. The order waits
> for the Job, holding a consumer of the auto-versioning queue, for up to `job.max-timeout`,
> 30 minutes by default.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/kubernetes.html).

## The validation metrics charts are drawn again

Since 6.0.0, the _Validation metrics_ chart showed its grid and its dates, but no line, no legend
and no values, for every validation stamp with numeric data — CHML counts, security findings,
metrics, test summaries, thresholds, fractions. This was so on the validation stamp page and in the
_Validation metrics_ dashboard widget. The chart now draws its series and its legend again.

## CVE-2026-102554 is fixed in the backend image

The backend image carried a Guava version affected by CVE-2026-102554, bundled in graphql-java.
No graphql-java release had the fix, so the finding was accepted rather than fixed. Yontrack now
runs graphql-java 25.2, which bundles a fixed Guava.

## Fixes

* [#2177](https://github.com/yontrack/yontrack/issues/2177) the slots of a project whose
  environments share the same order could swap places in the slot graph of the project from one
  refresh to the next. They are now ordered by environment order, then environment name
