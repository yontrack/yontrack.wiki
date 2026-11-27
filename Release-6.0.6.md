# Release 6.0.6

6.0.6 lets the auto-versioning pull requests on Bitbucket Server merge when another one was merged
just before them — the fix 5.5.13 brought to the 5.5 line.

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
