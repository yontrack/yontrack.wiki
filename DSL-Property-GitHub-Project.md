`def gitHub(String name)` - in `Project` only.

Associates the project with the GitHub configuration with the given `name`.

Example:

```groovy
ontrack.configure {
   gitHub 'ontrack', repository: 'nemerosa/ontrack', indexationInterval: 0
}
ontrack.project('project') {
   config {
       gitHub 'ontrack'
   }
}
```

[Go back to the DSL](DSL)
