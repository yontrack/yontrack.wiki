To associate a project with an existing [Subversion configuration](DSL Config Subversion):

`def svn (String name, String projectPath)`

To get the SVN project configuration:

`def getSvn()`

Example:

```groovy
// Associates a project with a 'myconfig' SVN configuration
ontrack.project('project') {
   properties {
       svn 'myconfig', '/project/trunk'
   }
}
// Gets the SVN configuration
def cfg = ontrack.project('project').properties.svn
assert cfg.configuration.name == 'myconfig'
assert cfg.projectPath == '/project/trunk'
```

[Go back to the DSL](DSL)
