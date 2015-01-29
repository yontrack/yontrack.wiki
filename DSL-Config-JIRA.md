Access to [JIRA](Working with JIRA) is done through the configurations:

`def jira(String name, String url, String user = '', String password = '')`

The list of JIRA configurations is accessible:

`List<String> getJira()`

Example:

```groovy
ontrack.configure {
   jira 'JIRA', 'http://jira'
}
assert ontrack.config.jira.find { it == 'JIRA' } != null
```

[Go back to the DSL](DSL)
