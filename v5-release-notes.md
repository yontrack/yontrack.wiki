# V5 release notes

## V5 content

See [V5 changes](v5-changes).

## Migration from V4

See [V5 migration](v5-migration).

## Changelog

### 5.0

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
