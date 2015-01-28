In order to create or update a Subversion configuration, use:

`def svn(Map<String, ?> parameters, String name)`

To get the list of Subversion configuration _names_, use:

`def getSvn()`

Example:

```groovy
// Create a Subversion configuration
ontrack.configure {
   svn 'myconfig', url: 'https://myhost/repo'
}
// Gets the list of Subversion configuration names
def names = ontrack.config.svn
```

Some parameters, like `url` are required. List of parameters is:

* **url** - URL of the Subversion repository (required)
* user
* password
* branchPattern - defaults to `.*/branches/[^/]+`
* tagPattern - defaults to `.*/tags/[^/]+`
* tagFilterPattern - none by default
* browserForPath - none by default
* browserForRevision - none by default
* browserForChange - none by default
* indexationInterval - 0 by default
* indexationStart - revision to start the indexation from (1 by default)

[Go back to the DSL](DSL)
