To get the [SVN branch configuration](Working with Subversion):

`def getSvn()`

To associate a branch with some Subversion properties:

`def svn (Map<String, ?> params)`

> Note that the project the branch belongs to must be [configured for Subversion](DSL Property Subversion Project).

The parameters are:

* `branchPath` - required - the path to the branch, relative to the repository
* `link` - optional - type of build link:
  * `tag` for build name as tag (default)
  * `tagPattern` for build name as tag pattern
  * `revision` for build name as revision
  * `revisionPattern` for build name containing the revision
  * see the [Subversion](Working with Subversion) documentation for more details
* `data` - optional - configuration data for the link, typically `[pattern: '...']` for `tagPattern` and `revisionPattern` links

Example:

```groovy
ontrack.project('project') {
   config {
       svn 'myconfig', '/project/trunk'
   }
   branch('mybranch') {
      config {
           svn branchPath: '/project/branches/mybranch',
               link: 'revisionPattern',
               data: [pattern: '2.0.*-{revision}']
       }
   }
}
def cfg = ontrack.branch('project', 'mybranch').config.svn
assert cfg.branchPath == '/project/branches/mybranch'
assert cfg.buildRevisionLink.id == 'revisionPattern'
assert cfg.buildRevisionLink.data.pattern == '11.8.4.*-{revision}'
```

## See also

* [DSL](DSL)
* [DSL for Subversion configurations](DSL Config Subversion)
* [DSL for Subversion in projects](DSL Property Subversion Project)
* [Working with Subversion](Working with Subversion)
