[Stale branches](Managing the branches) can be automatically disabled or even deleted.

> Since version 2.15.0

To enable this property on a project:

```groovy
ontrack.project('project').config {
   stale 15, 30
}

property = ontrack.project('project').config.stale
assert property.disablingDuration == 15
assert property.deletingDuration == 30
```

## See also

* [Go back to the DSL](DSL)
* [Stale branches](Managing the branches)
