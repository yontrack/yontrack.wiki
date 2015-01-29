When working with [GitHub](Working with GitHub), the access
to the GitHub API must be configured.

`def gitHub(Map<String, ?> parameters, String name)`

The `name` is the identifier of the configuration - if it already exists, it will be updated.

The parameters are the following:

* **repository** - the GitHub repository name, like `nemerosa/ontrack`
* user - user used to connect to GitHub (optional)
* password - password used to connect to GitHub (optional)
* oauth2Token - OAuth token to use instead of a user/password (optional)
* indexationInterval - interval (in minutes) between each synchronisation (Ontrack maintains internally a clone of the GitHub repository)

See the [documentation](Working with GitHub) to know the meaning of those parameters.

Example:

```groovy
ontrack.configure {
   gitHub 'ontrack', repository: 'nemerosa/ontrack', indexationInterval: 0, oauth2Token: 'ABCDEF'
}
assert ontrack.config.gitHub.find { it == 'ontrack' } != null
```

[Go back to the DSL](DSL)
