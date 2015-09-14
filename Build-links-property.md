A [build](Model) can be linked to other builds, using their project name and their build name.

## Input

> ![Build links input](property-build-links-dialog.png)

The names of the project and of the build might not exist.

## Representation

The list of build links is displayed in the list of properties:

> ![Build links displayed](property-build-links-display.png)

A link to the build page is associated with the build name if available; if the build does not exist, a warning icon, and an associated tooltip, is displayed.

## Decorations

The build links are displayed as decorations in the build page header:

> ![Build links decorations in header](property-build-links-decoration-header.png)

or in the list of builds:

> ![Build links decorations in list](property-build-links-decoration-list.png)

In both cases, if the build exists, the decoration is clickable. If the target build has been promoted, the associated promotions will also be displayed.

> ![Build links promotions](property-build-links-decoration-promotions.png)

## Querying

The build links properties can be used for queries:

* in [build filters](Managing the builds)
* in build searches
* in global searches

In all those cases, the syntax to find a match is:

* `project:` or `project:*` - all builds which contain a build link to the `project` [project](Project)
* `project:build` - all builds which contain a link to the build `build` in the `project` project
* `project:build*` - all builds which contain a link to a build starting with `build` in the `project` project. The `*` wildcard can be used in any place

## See also

* [DSL](DSL Property Build Links)
* [Using properties](Using properties)
