The _build filters_ are responsible for the filtering of _builds_ when listing them for a _branch_.

### Usage

By default, only the last 10 builds are shown for a branch, but a user can choose to create filters for a branch, and to select them.

The filters he creates are saved for later use:
* locally, in its local browser storage
* remotely, on the server, if he is connected

For a given branch, a filter is identified by a name. The list of available filters for a branch is composed of those stored locally and of those returned by the server. The later ones have priority when there is a name conflict.

### Implementation

The `BuildFilter` interface defines how to use a filter from the service point of view. It defines, among other things:

* which number of builds is acceptable
* which builds to accept
* ...

A `BuildFilter` is returned by the `BuildFilterService` using either:

* a name
* a name and a map definition
* a name, a type and a map definition

The service determines the type of `BuildFilter` by using either the name or the type, and uses injected `BuildFilterProvider`s to get an actual instance.

Additionally, the service saves the build map definition in the user's preferences if the user is logged, together with the name and the type.

When the user wants to create a new filter, he must:

* give a name
* select a build filter type
* fill the build filter properties

In order to allow for edition at client side, the `BranchController` calls the `BuildFilterService` in order to get a `BuildFilters` instance:

* a list of `BuildFilterForm` instances which contain:
  * the `Form` for the build filter
  * the type of the build filter provider
* the list of his filters for the current branch using the list of `BuildFilterResource`s, which contain:
  * the filter's name
  * the pre-filled `BuildFilterForm` used for edition
  * the map definition for this filter

When a filter is applied, it is saved locally using a `BuildFilterResource` map representation.

### Current filter

The current filter is saved either in:
* the user's preferences if he is logged in, as part of the `BuildFilters` object
* the local storage

### Applying a filter

Applying a filter on a branch is done by using a GET request with all the parameters in being described on the URL:
* map definition (always)
* type and name (for saving a filter)