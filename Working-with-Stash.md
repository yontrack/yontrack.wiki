[Stash](https://www.atlassian.com/software/stash/) is an enterprise Git repository manager by Atlassian.

When [working with Git](Working with Git) in Ontrack, one can configure a project to connect to a Git repository defined in Stash in order to access to the change logs.

## General configuration

The access to a Stash instance must be configured.

1. as [administrator](Secutiry), go to the _Stash configurations_ menu
1. click on _Create a configuration_
1. in the configuration dialog, enter the following parameters:
   * **Name**  - unique name for the configuration
   * **URL** - URL to the Stash instance
   * User & Password - credentials used to access Stash - Ontrack only needs a read access to the repositories
   * Indexation interval - interval (in minutes) between each synchronisation (Ontrack maintains internally a clone of the Stash repositories)
   * Issue configuration - [configured issue service](Working with issues) to use when looking for issues in commits (_as of now, this is defined globally for all the repositories in Stash. This might change in the future_)

The existing configurations can be updated and deleted.

## Project configuration

The link between a project and a Stash repository is defined by the _Stash configuration_ property:

* **Configuration** - selection of the Stash configuration created before - this is used for the access and the issues management
* **Project** - name of the _Stash project_
* **Repository** - name of the _Stash repository_

Branches can be [configured for Git](Working with Git) independently.

## See also

* [Usage](Usage)
* [Working with Git](Working with Git)
* [Working with issues](Working with issues)
* [DSL configuration for Stash](DSL Config Stash)
