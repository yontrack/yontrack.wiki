A [build](Model) can be linked to other builds, using their project name and their build name.

To set some build links on a build:

```groovy
def build = ...
build.config.buildLink 'project1', '11.0'
build.config.buildLink 'project2', '2.3.1'
```

> Several links can be attached to a build, by calling the `buildLink` method several times.

To get the list of build links:

```groovy
def links = build.config.buildLinks
assert links.size == 2
def link = links[0]
assert link.project = 'project1'
assert link.build = '11.0'
assert link.page = '...' // URL to the build page
```

The `page` property of the link is a URL to the page of the link.

## See also

* [Build links](Build links property)
* [Go back to the DSL](DSL)
