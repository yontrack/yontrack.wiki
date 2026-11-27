# Release 5.5.13

5.5.13 lets the auto-versioning pull requests on Bitbucket Server merge when another one was merged
just before them, and fixes the project selector and the form of the _Validations of last promoted
build_ widget.

## Auto-merge on Bitbucket Server survives a target branch which moved

When several auto-versioning pull requests targeted the same branch of a Bitbucket Server
repository, their auto-merges raced each other. Yontrack waited for a pull request to be mergeable,
then asked Bitbucket Server to merge it once. If another pull request had been merged into the
target branch in between, Bitbucket Server rejected the merge with a `409 Conflict`, although the
pull request had no conflict, and the auto-versioning order ended in error.

Such a rejection is no longer final: Yontrack checks the pull request again and, once it is
mergeable again, merges it. The retries happen within the existing _Auto merge timeout_ of
_Settings_ > _Bitbucket Server_, polling every _Auto merge interval_ — 10 minutes and 30 seconds
by default. A pull request with a real conflict never becomes mergeable again, and is left open when
the timeout expires, as before. Any other error of the merge is not retried.

## The project selector keeps up with what you type

The project selector — used to jump to a project, in the filters of the auto-versioning audit, to
create a slot, to add a validation on promotion, and in the forms of the dashboard widgets — used
to ignore what you typed while a search was running, and stayed on the results of the first
letters. It now searches for the latest text once you stop typing, and a late response no longer
replaces a newer one.

## The _Validations of last promoted build_ widget keeps its promotion level

When editing a _Validations of last promoted build_ widget, its form used to show its _Promotion
level_ blank, and saving it without selecting the level again removed it from the widget. The form
now shows the current level.
