When a branch is configured for a SCM (Git, Subversion), a [change log](Working with change logs) can be computed between two builds and following collections can be displayed:

* revisions or commits
* issues
* file changes

> Note that change logs can also be computed between builds which belong to different branches, as long as they are in the same project.

## Getting the change log

Given two builds, one gets access to the change log using:

```groovy
def build1 = ontrack.build('proj', 'master', '1')
def build2 = ontrack.build('proj', 'master', '2')

def changelog = build1.getChangeLog(build2)
```

> Note that the returned change log might be `null` if the project and branches are not correctly configured.

On the returned `ChangeLog` object, one can access commits, issues and file changes.

## Commits

The list of commits can be accessed using the `commits` property:

```groovy
changeLog.commits.each {
    println "* ${it.shortId} ${it.message} (${it.author} at ${it.timestamp})"
}
```

Each item in the `commits` collection has the following properties:

* `id` - identifier, revision or commit hash
* `shortId` - short identifier, revision or abbreviated commit hash
* `author` - name of the committer
* `timestamp` - ISO date for the commit time
* `message` - raw message for the commit
* `formattedMessage` - HTML message with links to the issues
* `link` - link to the commit

> Note that this covers only the common attributes provided by Ontrack - additional properties are also available for a specific SCM.

## Issues

The list of issues can be accessed using the `issues` property:

```groovy
changeLog.issues.each {
    println "* ${it.displayKey} ${it.status} ${it.summary}"
}
```

Each item in the `issues` collection has the following properties:

* `key` - identifier, like `1`
* `displayKey` - display key (like `#1`)
* `summary` - short title for the issue
* `status` - status of the issue
* `url` - link to the issue

> Note that this covers only the common attributes provided by Ontrack - additional properties are also available for a specific SCM.

## Exporting the change log

The change log can also be exported as text (HTML and Markdown are also available):

```
String text = changeLog..exportIssues(
        format: 'text',
        groups: [
                'Bugs'        : ['defect'],
                'Features'    : ['feature'],
                'Enhancements': ['enhancement'],
        ],
        exclude: ['design', 'delivery']
)
```

* `format` can be one of `text` (default), `html` or `markdown`
* `groups` allows to group issues per type. If not defined, no grouping is done
* `exclude` defines the types of issues to not include in the change log
* `altGroup` defaults to _Other_ and is the name of the group where remaining issues do not fit.

## File changes

The list of file changes can be accessed using the `files` property:

```groovy
changeLog.files.each {
    println "* ${it.path} (${it.changeType})"
}
```

Each item in the `files` collection has the following properties:

* `path` - path changed
* `changeType` - nature of the change
* `changeTypes` - list of changes on this path

> Note that this covers only the common attributes provided by Ontrack - additional properties are also available for a specific SCM.

## See also

* [Working with change logs](Working with change logs)
