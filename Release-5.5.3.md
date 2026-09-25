# Release 5.5.3

5.5.3 lets a template refer to the commit of a build.

## The commit of a build in templates

No templating source used to expose the commit of a build, although most builds carry one — the CI
configuration records it on every build it creates, from `GIT_COMMIT` or `GITHUB_SHA`. A template
which needed it, such as the inputs of a `github-workflow` notification passing the promoted commit
to a deployment workflow, had to rely on a second copy stored as meta-information and read with
`${build.meta?name=commit}`.

`${build.scmCommit}` now renders the full hash of the build's commit, as the SCM of its project
knows it — GitHub, GitLab or Bitbucket:

```yaml
channel: github-workflow
channelConfig:
  config: github
  owner: my-org
  repository: my-site
  workflowId: promote.yml
  reference: main
  inputs:
    - name: commit
      value: ${build.scmCommit}
```

It renders an empty string when the project has no SCM configured, or when the build has no commit,
the same way `${branch.scmBranch}` does for a branch. A copy kept as meta-information only for this
purpose can be dropped.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/generated/templating/sources/templating-source-scmCommit.html).
