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

![Change log files](changelog.files.png)

Each file change is associated with the corresponding changes. This includes the list of revisions for Subversion.

Additionally, you can define filters on the file changes, in order to have access to a list of files impacted by the change log.

By entering a ANT-like pattern, you can display the file paths which match:

![Change log files filter](changelog.files.quickfilter.png)

For more complex selections, you can clock on the _Edit_ button and you'll have a dialog box which allows you to define:

* a name for your filter
* a list of ANT-like patterns to match

![Change log files filter dialog](changelog.files.filterdialog.png)

If you are authorised, you can also save this filter for the project, allowing its selection by all users.

![Change log files filter share](changelog.files.filtershare.png)

In the list of filters, you find the filters you have defined and the ones which have been shared for the whole project. The latter ones are marked with an asterisk (*):

![Change log files filter shared](changelog.files.filtershared.png)

You can update and delete filters. Note that the shared filters won't be actually updated or deleted, unless you are authorised.

Finally, you can get the unified diff for the selected filter by clicking on the _Diff_ button:

![Change log files filter diff](changelog.files.filterdiff.png)

This will display a dialog with:

* the unified diff you can copy
* a permalink which allows you download the diff from another source

You can obtain a quick diff on one file by clicking on the icon at the right of a file in the change log:

![Quick diff on file](changelog.files.quickdiff.png)

## See also

* [DSL Change log](DSL Change log)
