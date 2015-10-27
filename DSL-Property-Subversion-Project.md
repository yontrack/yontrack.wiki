To associate a project with an existing [Subversion configuration](DSL Config Subversion):

`def svn (String name, String projectPath)`

To get the SVN project configuration:

`def getSvn()`

Example:

```groovy
// Associates a project with a 'myconfig' SVN configuration
ontrack.project('project') {
   config {
       svn 'myconfig', '/project/trunk'
   }
}
// Gets the SVN configuration
def cfg = ontrack.project('project').config.svn
assert cfg.configuration.name == 'myconfig'
assert cfg.projectPath == '/project/trunk'
```

## See also

* [DSL](DSL)
* [DSL for Subversion configurations](DSL Config Subversion)
* [DSL for Subversion in branches](DSL Property Subversion Branch)
* [Working with Subversion](Working with Subversion)
