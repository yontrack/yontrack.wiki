`def gitHub(String name)` - in `Project` only.

Associates the project with the GitHub configuration with the given `name`.

Example:

```groovy
ontrack.configure {
   gitHub 'github.com'
}
ontrack.project('project') {
   config {
       gitHub 'github.com', repository: 'nemerosa/ontrack', indexationInterval: 0
   }
}
```

[Go back to the DSL](DSL)
