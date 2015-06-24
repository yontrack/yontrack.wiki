Some arbitrary meta information properties can be associated with any [entity](Model) in Ontrack, using a set of values for some names, and optionally some links.

## Input

> ![Meta information input](property-meta-information-dialog.png)

## Representation

The list of meta information properties is of course displayed in the list of properties:

> ![Meta information displayed](property-meta-information-display.png)

... and as a decoration:

> ![Meta information decoration](property-meta-information-decoration.png)

## Querying

The meta information properties can be used for queries:

* in [build filters](Managing the builds)
* in build searches
* in global searches

In all those cases, the syntax to find a match is:

* `name:` or `name:*` - all entities which contain a `name` meta information property
* `name:value` - all entities which contain a `name` meta information property with the exact `value`
* `name:val*` - all entities which contain a `name` meta information property whose value starts with `val`
* the `*` wildcard can be used in any place

## See also

* [DSL](DSL Property Meta Information)
* [Using properties](Using properties)
