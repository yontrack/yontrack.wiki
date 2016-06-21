A [build](Model) can be linked to other builds, using their project name and their build name.

This is particularly useful to represent dependencies between builds and projects.

## Definition of links

If authorized, you'll see a _Build links_ command at the top of the build page:

> ![Build links command](property-build-links-command.png)

Clicking on this link will open a dialog which allows you to define the list of links:

> ![Build links input](property-build-links-dialog.png)

Note that:

* usually, you'll probably edit those links in an automated process using the [DSL](DSL Property Build Links)
* you cannot define or see links to builds for which the project is not accessible to you

## Decorations

The build links are displayed as decorations in the build page header:

> ![Build links decorations in header](property-build-links-decoration-header.png)

or in the list of builds:

> ![Build links decorations in list](property-build-links-decoration-list.png)

In both cases, the decoration is clickable. If the target build has been promoted, the associated promotions will also be displayed.

> ![Build links promotions](property-build-links-decoration-promotions.png)

## Querying

The build links properties can be used for queries:

* in [build filters](Managing the builds)
* in build searches
* in global searches

In all those cases, the syntax to find a match is:

* `project`, `project:` or `project:*` - all builds which contain a build link to the `project` [project](Project)
* `project:build` - all builds which contain a link to the build `build` in the `project` project
* `project:build*` - all builds which contain a link to a build starting with `build` in the `project` project. The `*` wildcard can be used in any place

## See also

* [DSL](DSL Property Build Links)
* [Using properties](Using properties)
