When working with [Git](Working with Git) or [Subversion](Working with Subversion), you have the opportunity to get a change log between two [builds](Managing the builds) of the same project. In the [branch view](Managing the branches), Two radio buttons columns are available in the build list, which allow you to select the change log boundaries:

![Change log selection](changelog.selection.png)

The _Change log_ button displays the change log page, which contains four sections:

* general information about the two build boundaries
* the commits (for Git) or revision (for Subversion) section
* the issues section
* the file changes selection

Only the first section (build information) is always displayed - the three other ones are displayed only when you request them by clicking on one of the corresponding buttons or links.

Note that the issue section is available only if the corresponding SCM configuration (Git or Subversion) is associated with an issue server (like [JIRA](Working with JIRA) or [GitHub](Working with GitHub)).

## Commits/revisions

This section displays the changes between the two build boundaries. For Git, the associated commit graph is also displayed:

## Issues

The list of issues associated with the commits between the two build boundaries is displayed here:

## File changes

The list of file changes between the two build boundaries is displayed here:



Each file change is associated with the corresponding changes. This includes the list of revisions for Subversion:



Additionally, you can define filters on the file changes, in order to quickly have access to a list of files impacted by the change log.

By entering a ANT-like pattern, you can select only the matching file paths:


By clicking on the _Edit_ button, you have a dialog box which allows you to define:

* a name for your filter
* a list of ANT-like patterns to match

If you are authorised, you can also save this filter for the project, allowing its selection by all users.
