Creating the promotion levels for each branch, or making sure they are always up to date, can be a non trivial task. Having mechanisms like cloning or [template](Branch templating) can help, but then one must still make sure the list of promotion levels in the template is up to date and than the template is regularly synchronised.

Another approach is to allow projects to create automatically the promotion levels on demand, whenever a build is promoted. This must of course be authorised at project level and a list of predefined promotion levels must be maintained globally.

> This feature is available in Ontrack 2.14.0

## Predefined promotion levels

The management of predefined promotion levels is accessible to any _Administrator_, in his user menu.

He can create, edit and delete predefined promotion levels, and associate images with them.

> Note that deleting a predefined promotion level has no impact on the ones which were created from it in the branches. No link is kept between the promotion levels in the branches and the predefined ones.

## Authorising projects

By default, a project does not authorise the automatic creation of a promotion level. In case one attempts to validate a build using a non existing promotion level, an error would be thrown.

In order to enable this feature on a project, add the _Auto promotion levels_ property to the project and set _Auto creation_ to _Yes_.

Disabling the auto creation can be done either by setting _Auto creation_ to _No_ or by removing the property altogether.

## Auto creation of promotion levels

When the auto creation is enabled, build promotions using a promotion level name will follow this procedure:

* if the promotion level is already defined in the branch, it is of course used
* if the promotion level is predefined, it is used to create a new one on the branch and is then used
* in any other case, an error is displayed

> Note that the auto creation of promotion levels is available only through the [DSL](DSL) or through the API. It is not accessible through the GUI, where only the promotion levels of the branch can be selected for a build promotion.

## Note on the Ontrack plug-in

The [Jenkins Ontrack plug-in](https://wiki.jenkins-ci.org/display/JENKINS/Ontrack+Plugin) must have at least the version 2.14.0, working with at least a server 2.14.0, in order to work.

## See also

* [Managing the promotion levels](Managing the promotion levels)
