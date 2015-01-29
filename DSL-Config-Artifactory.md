Access to [Artifactory](Working with Artifactory) is done through the configurations:

`def artifactory(String name, String url, String user = '', String password = '')`

The list of Artifactory configurations is accessible:

`List<String> getArtifactory()`

Example:

```groovy
ontrack.configure {
   artifactory 'Artifactory', 'http://artifactory'
}
assert ontrack.config.artifactory.find { it == 'Artifactory' } != null
```

[Go back to the DSL](DSL)
