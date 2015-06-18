Several [branches](Model) can be defined per [project](Managing the projects).

## Managing the branches directly from the project page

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

## See also

* [[Usage]]
* [[Branch templating]]
