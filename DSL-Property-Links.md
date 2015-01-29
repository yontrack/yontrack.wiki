Arbitrary names links can be associated with projects, branches, etc.

To set a map of links (title --> link):

`def links(Map<String, String> links)`

To get the list of links:

`Map<String, String> getLinks()`

Example:

```groovy
ontrack.project('project') {
   config {
       links 'project': 'http://project'
   }
   branch('test') {
       config {
           links 'branch': 'http://branch'
       }
       build('1') {
           config {
               links 'build': 'http://build'
           }
       }
   }
}
assert ontrack.project('project').config.links.project == 'http://project'
assert ontrack.branch('project', 'test').config.links.branch == 'http://branch'
assert ontrack.build('project', 'test', '1').config.links.build == 'http://build'
```

[Go back to the DSL](DSL)
