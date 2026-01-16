# V5 release notes

## V5 content

See [V5 changes](v5-changes).

## Migration from V4

See [V5 migration](v5-migration).

## Changelog

### 5.0


### 5.0.4

* [#1517](https://github.com/nemerosa/ontrack/issues/1517) GraphQL semantic changelog always returns issues

#### 5.0.3

Semantic changelogs based on [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) are now supported.

See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html)
for more information.

#### 5.0.2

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

#### 5.0.1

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
