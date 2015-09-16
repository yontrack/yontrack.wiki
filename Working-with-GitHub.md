[GitHub](https://github.com) is an enterprise Git repository manager on the cloud or hosted in the premises.

When [working with Git](Working with Git) in Ontrack, one can configure a project to connect to a GitHub repository.

## General configuration

The access to a GitHub instance must be configured.

1. as [administrator](Security), go to the _GitHub configurations_ menu
1. click on _Create a configuration_
1. in the configuration dialog, enter the following parameters:
   * **Name**  - unique name for the configuration
   * URL - URL to the GitHub instance. If left blank, it defaults to the https://github.com location
   * User & Password - credentials used to access GitHub - Ontrack only needs a read access to the repositories
   * OAuth2 token - authentication can also be performed using an API token instead of using a user/password pair

The existing configurations can be updated and deleted.

> Although it is possible to work with an anonymous user when accessing GitHub, this is not recommended. The rate of the API call will be limited and can lead to some errors.

## Project configuration

The link between a project and a GitHub repository is defined by the _GitHub configuration_ property:

* **Configuration** - selection of the GitHub configuration created before - this is used for the accesses
* **Repository** - GitHub repository, like `nemerosa/ontrack`
* Indexation interval - interval (in minutes) between each synchronisation (Ontrack maintains internally a clone of the GitHub repositories)

Branches can be [configured for Git](Working with Git) independently.

## Issue management

When working with GitHub, the [issue management](Working with issues) is automatically the one from GitHub itself.

> As for now, there is no way to use any other issue service.

## Migration notes

Versions prior to 2.14.0 could only refer to GitHub on the cloud. When upgrading to Ontrack 2.14.0 or more recent, the old general and project configurations are migrated automatically.

## See also

* [Usage](Usage)
* [Working with Git](Working with Git)
* [Working with issues](Working with issues)
* [DSL configuration for GitHub](DSL Config GitHub)
