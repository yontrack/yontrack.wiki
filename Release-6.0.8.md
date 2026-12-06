# Release 6.0.8

6.0.8 stops the indexation of the SCM commits from scanning the disabled projects.

## The SCM commits of disabled projects are no longer scanned

The scans which make the SCM commits searchable — the incremental one every hour, and the full one
every week — went through every project, disabled or not. A disabled project whose repository was
gone, deleted or moved, logged an error at every scan:

```
[search][indexation][scm-commits] Cannot index new commits for project <project>
Remote Git repository does not exist: https://github.com/<org>/<repo>.git
```

Both scans now skip the disabled projects. The hourly scan leaves a disabled project's commits in
the search as they were, and carries on after its last indexed commit once the project is enabled
again. The weekly full scan rebuilds the commits of the enabled projects only: from then on, the
commits of a disabled project are no longer found by the search, until the project is enabled again
and its next hourly scan indexes all its commits once more.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/operations/search-index.html#jobs).
