Several [branches](Model) can be defined per [project](Managing the projects).

## Managing the branches in the project page

If you click on the _Show all branches_ button in the project page, you can display all the branches, including the ones being disabled and the [templates](Branch templating).

According to your authorisations, the following commands will be displayed as icons just on the right of the branch name, following any other decoration:

* disabling the branch
* enabling the branch
* deleting the branch

![Branch commands](project-page-branch-management.png)

This allows you to have a quick access to the management of the branches in a project. Only the deletion of a branch will prompt you about your decision.

## Branch templating

In a context where branches are numerous, because the workflow you're working with implies the creation of many branches (feature branches, release branches, ...), each
of them associated with its own pipeline, creating the branches by hand, even by cloning or copying them would be too much an effort.

_ontrack_ gives the possibility to create _branch templates_ and to automatically create branches using this template according to a list of branches. This list of branches
can either be static or provided by the SCM.

See [[Branch templating]] for details about using this feature.

## Managing stale branches

> Since version 2.15.0

By default, Ontrack will keep all the branches of a project forever. This can lead to a big number of branches to be displayed.

You can configure a project to _disable_ branches after a given number of days has elapsed since the last build, and then to _delete_ them after an additional number of days has elasped again.

To configure this:

* go to the project page
* select the _Stale branches_ property and add it:

![Stale property](property-stale-selection.png)

* set the number of days before disabling and the number of days before deleting

![Stale dialog](property-stale-dialog.png)

If the _disabling_ days are set to 0, no branch will be ever disabled or deleted.

If the _deleting_ days are set to 0, no branch will ever be deleted.

In the sample above, the stale branches will be disabled after 60 days (not shown any longer by default), and after again 300 days, they will be deleted (so after 360 days in total).

Note that the _Stale branches_ property can also be set programmatically using the [DSL](DSL Property Stale Branches).

## See also

* [[Usage]]
* [[Branch templating]]
