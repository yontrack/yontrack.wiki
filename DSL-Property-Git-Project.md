Associates a project with a [Git configuration](Working with Git).

`def git(String name)`

Gets the associated Git configuration:

`def getGit()`

Example:

```groovy
ontrack.configure {
   git 'ontrack', remote: 'https://github.com/nemerosa/ontrack.git', user: 'test', password: 'secret'
}
ontrack.project('project') {
   config {
       git 'ontrack'
   }
}
def cfg = ontrack.project('project').config.git
assert cfg.configuration.name == 'ontrack'
```

[Go back to the DSL](DSL)
