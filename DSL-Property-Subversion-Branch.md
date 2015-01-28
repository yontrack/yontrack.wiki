To associate a branch with some Subversion properties:

`def svn (String name, String projectPath)`

Note that the project the branch belongs to must be [configured for Subversion](DSL Property Subversion Project).

To get the SVN branch configuration:

`def getSvn()`

Example:

```groovy
ontrack.project('project') {
   properties {
       svn 'myconfig', '/project/trunk'
   }
   branch('mybranch') {
       properties {
           svn '/project/branches/mybranch', '/project/tags/{build:mybranch-*}'
       }
   }
}
def cfg = ontrack.branch('project', 'mybranch').properties.svn
assert cfg.branchPath == '/project/branches/mybranch'
assert cfg.buildPath == '/project/tags/{build:mybranch-*}'
```

[Go back to the DSL](DSL)
