`def gitBranch(String branch, Map<String, ?> params = [:])` - in `Branch` only.

Defines the [Git properties](Working with Git) for an Ontrack branch. `branch` is the name of the Git branch. Possible parameters are:

* `buildCommitLink.id` & `buildCommitLink.data` are the definition of the link between the Ontrack builds and the Git commits. See the samples below.

* `override` - `true` or `false` - defines if the synchronisation overrides or not the existing builds (defaults to `false`)
* `buildTagInterval` - interval in minutes between each synchronisation between the builds and Git branch. 0 (default) to disable. Note that not all build commit links allow for synchronisation

Examples:

* for a branch whose build names are long commits (the default):

```groovy
ontrack.branch('project') {
   branch('1.0') {
      config {
         gitBranch 'release/1.0'
      }
   }
}
```

* for a branch whose build names are short commits:

```groovy
ontrack.branch('project') {
   branch('1.0') {
      config {
         gitBranch 'release/1.0', [
            buildCommitLink: [
               id: 'commit',
               data: [
                  abbreviated: true
               ]
            ]
         ]
      }
   }
}
```

* for a branch whose build names are associated to Git tags following a given pattern

```groovy
ontrack.branch('project') {
   branch('1.0') {
      config {
         gitBranch 'release/1.0', [
            buildCommitLink: [
               id: 'tagPattern',
               data: [
                  pattern: '1.0.*'
               ]
            ]
         ]
      }
   }
}
```

* for a branch whose build are associated to Git commits using a Git property:

```groovy
ontrack.branch('project') {
   branch('1.0') {
      config {
         gitBranch 'release/1.0', [
            buildCommitLink: [
               id: 'git-commit-property'
            ]
         ]
      }
   }
}
```

[Go back to the DSL](DSL)
