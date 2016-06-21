The builds are displayed for a branch.

## Filtering the builds

By default, only the 10 last builds of a branch are shown but you have the possibility to create _build filters_ in order to change the list of displayed builds for a branch.

The management of filters is done using the _Filter_ buttons at the top-left and bottom-left corners of the build list. Those buttons behave exactly the same way. They are not displayed if no build has ever been created for the branch.

Some filters, like _Last build per promotion_, are predefined, and you just have to select them to apply them.

You can create custom filters using the _build filter types_ which are in the _New filter_ section at the end of the _Filter_ menu. You fill in the filter parameters and
apply the filter by clicking on _OK_.

If you give your filter a name, this filter will be saved locally for the current branch and can be reused later on when using the same browser on the same machine account. If you are logged, you can save this filter for your account at _ontrack_ level so you can reuse it from any workstation.

If the filter is not named, it will be applied all the same but won't be editable nor being able to be saved.

You can delete and edit any of your own filters.

You can disable any filtering by selection _Erase filter_. You would then return to the default: last 10 builds. Note that the saved filters are not impacted by this operation.

### Sharing filters

By selecting the _Permalink_ option in the _Filter_ menu, you update your browser's URL to include information about the current selected filter. By copying this URL and send to another user, this other user will be able to apply the same filter than you, even if he did not create it in the first place.

Even anonymous (unnamed) filters can be shared this way.

## Build links

Builds can be linked to other builds to indicate dependencies. See the [build links](Build links) documentation for more details.

## See also

* [Model](Model)
* [Build links](Build links)
