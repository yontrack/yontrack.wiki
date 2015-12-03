`def gitHub(Map<String, ?> parameters, String name)` - in `Project` only.

Associates the project with the [GitHub configuration](Working with GitHub) with the given `name`.

The parameters are:

* **`repository`** - repository in GitHub
* `indexationInterval` - interval (in minutes) between each synchronisation (Ontrack maintains internally a clone of the GitHub repositories)

Example:

```groovy
ontrack.configure {
   github 'github.com', oauth2Token: 'abcdef'
}
ontrack.project('project') {
   config {
       gitHub 'github.com', repository: 'nemerosa/ontrack'
   }
}
assert ontrack.project('project').config.gitHub.configuration.name == 'github.com'
assert ontrack.project('project').config.gitHub.repository == 'nemerosa/ontrack'
```

## See also

* [DSL GitHub configuration](DSL Config GitHub)
* [DSL](DSL)
* [Working with GitHub](Working with GitHub)
