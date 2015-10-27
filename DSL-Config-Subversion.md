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
* ~~branchPattern - defaults to `.*/branches/[^/]+`~~ gone since 2.16
* ~~tagPattern - defaults to `.*/tags/[^/]+`~~ gone since 2.16
* tagFilterPattern - none by default
* browserForPath - none by default
* browserForRevision - none by default
* browserForChange - none by default
* indexationInterval - 0 by default
* indexationStart - revision to start the indexation from (1 by default)
* issueServiceConfigurationIdentifier - identifier for the issue service (optional)

Example of issue link (with JIRA):

```groovy
ontrack.configure {
   jira 'MyJIRAConfig', 'http://jira'
   svn 'myconfig', url: 'https://myhost/repo', issueServiceConfigurationIdentifier: 'jira:MyJIRAConfig'
}

```

## See also

* [DSL](DSL)
* [DSL for Subversion in projects](DSL Property Subversion Project)
* [DSL for Subversion in branches](DSL Property Subversion Branch)
* [Working with Subversion](Working with Subversion)
