Some arbitrary meta information properties can be associated with any [entity](Model) in Ontrack, using a set of values for some names, and optionally some links and categories.

## Input

> ![Meta information input](property-meta-information-dialog.png)

## Representation

The list of meta information properties is displayed in the list of properties:

> ![Meta information displayed](property-meta-information-display.png)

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

> Note that neither the link nor the category can be used for the search, only the name and the value.

## See also

* [DSL](DSL Property Meta Information)
* [Using properties](Using properties)
