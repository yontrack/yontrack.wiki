When working with [GitHub](Working with GitHub), the access to the GitHub API must be configured.

`def gitHub(Map<String, ?> parameters, String name)`

The `name` is the identifier of the configuration - if it already exists, it will be updated.

The parameters are the following:

* **url** - the GitHub URL - is set by default to `https://github.com` if not filled in, allowing for using GitHub enterprise as well
* user - user used to connect to GitHub (optional)
* password - password used to connect to GitHub (optional)
* oauth2Token - OAuth token to use instead of a user/password (optional)

> See the [documentation](Working with GitHub) to know the meaning of those parameters.

Example:

```groovy
ontrack.configure {
   gitHub 'github.com', oauth2Token: 'ABCDEF'
}
assert ontrack.config.gitHub.find { it == 'github.com' } != null
```

You can also configure an anonymous access to https://github.com (not recommended) by doing:

```groovy
ontrack.configure {
   gitHub 'github.com'
}
```

## See also

* [DSL](DSL)
* [Working with GitHub](Working with GitHub)
