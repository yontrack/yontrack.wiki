When working with [Stash](Working with Stash), the access
to the Stash application must be configured.

`def stash(Map<String, ?> parameters, String name)`

The `name` is the identifier of the configuration - if it already exists, it will be updated.

The parameters are the following:

* **url** - the URL of the Stash instance
* user - user used to connect to Stash (optional)
* password - password used to connect to Stash (optional)
* indexationInterval - interval (in minutes) between each synchronisation (Ontrack maintains internally a clone of the Stash repository)

Example:

```groovy
ontrack.configure {
   stash 'MyStash', repository: 'https://stask.example.com', indexationInterval: 30
}
assert ontrack.config.stash.find { it == 'MyStash' } != null
```

## See also

* [DSL](DSL)
* [Working with Stash](Working with Stash)
