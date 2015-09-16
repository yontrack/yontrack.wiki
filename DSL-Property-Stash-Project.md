`def stash(String name, String project, String repository)` - in `Project` only.

Associates the project with the Stash configuration with the given `name` and specifies
the project in Stash and the repository.

Example:

```groovy
ontrack.configure {
   stash 'MyStash', repository: 'https://stash.example.com', indexationInterval: 30
}
ontrack.project('project') {
   config {
       stash 'MyStash', 'PROJECT', 'my-repo'
   }
}
assert ontrack.project('project').config.stash.configuration.name == 'MyStash'
assert ontrack.project('project').config.stash.project == 'PROJECT'
assert ontrack.project('project').config.stash.repository == 'my-repo'
assert ontrack.project('project').config.stash.repositoryUrl == 'https://stash.example.com/projects/PROJECT/repos/my-repo'
```

## See also

* [DSL Stash configuration](DSL Config Stash)
* [Go back to the DSL](DSL)
