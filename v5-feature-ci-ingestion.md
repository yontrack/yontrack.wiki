V5 CI Ingestion
===============

> The examples below are still subject to change and are only for illustration purposes.

The usual way of feeding data into Yontrack was to use the GraphQL CLI, either directly or via integrations like Jenkins
pipeline steps, GitHub actions, CLI, etc.

For the configuration of the projects and branches, this was always a bit cumbersome and verbose, leading to bloated
pipeline files.

You can now use a unique endpoint to feed the configuration data into Yontrack.

For example, you can just use one unique endpoint to send a configuration file to Yontrack:

```yaml
version: v1
configuration:
  defaults:
    branch:
      validations:
        BUILD:
          tests: {}
        UI_UNIT:
          tests: {}
        KDSL.ACCEPTANCE:
          tests: {}
        PLAYWRIGHT:
          tests: {}
      promotions:
        BRONZE:
          validations:
            - BUILD
            - UI_UNIT
            - KDSL.ACCEPTANCE
            - PLAYWRIGHT
        RELEASE:
          promotions:
            - BRONZE
          validations:
            - GITHUB.RELEASE
      notificationsConfig:
        notifications:
          - name: On validation error
            events:
              - new_validation_run
            keywords: failed
            channel: slack
            channelConfig:
              channel: '#notifications'
              type: 'ERROR'
            contentTemplate: |
              Build ${build} has failed on ${validationStamp}.
          - name: On BRONZE
            promotion: BRONZE
            events:
              - new_promotion_run
            channel: slack
            channelConfig:
              channel: '#notifications'
              type: 'SUCCESS'
            contentTemplate: |
              Build ${build} has been promoted to ${promotionLevel}.
          - name: On RELEASE
            promotion: RELEASE
            events:
              - new_promotion_run
            channel: slack
            channelConfig:
              channel: '#internal-releases'
              type: 'SUCCESS'
            contentTemplate: |
              Ontrack ${build} has been released.

              ${promotionRun.changelog?title=true}
  custom:
    configs:
      - conditions:
          - name: branch
            config: '^release/\d+\.\d+$'
        branch:
          notificationsConfig:
            notifications:
              - name: On RELEASE
                channelConfig:
                  channel: '#internal-releases'
              - name: On RELEASE deploy the Demo Beta
                promotion: RELEASE
                events:
                  - new_promotion_run
                channel: workflow
                channelConfig:
                  workflow:
                    name: Deploy Demo Beta
                    nodes:
                      - id: start
                        description: Start deployment
                        executorId: slot-pipeline-creation
                        data:
                          environment: demo-beta
```

This configuration can be passed using the GraphQL API and some context:

```graphql
mutation {
    configureBuild(input: {
        config: "...",
        env: [...]
    }) {
        build {
            id
        }
        errors {
            message
        }
    }
}
```

The `config` input is the YAML configuration.

The `env` lists all the available context, typically a list of the available environment variables.

This GraphQL call would most often be wrapped in some CI engine specifics.

## Ontrack CLI

```shell
ontrack-cli ci config \
  --file .yontrack/ci.yaml \
  --env ... \
  --env ...
```

## Jenkins pipeline step

```groovy
ontrackCliCIConfig(config: '.yontrack/ci.yaml')
```

The following environment variables are passed to Yontrack:

* starting with `GIT_`
* starting with `JOB_`
* starting with `NODE_`
* starting with `BUILD_`
* `JENKINS_URL`
* `BRANCH_NAME`
* `VERSION`
* `GIT_URL`

> No other environment variable is passed to prevent exposing secrets.

These environment variables are used for:

* `JENKINS_URL` - used by Yontrack to detect that the call is coming from Jenkins. It can also be set explicitly by using `ci: 'jenkins'` in the step.
* `GIT_URL` - used by Yontrack to detect the Git URL and therefore the SCM type (Bitbucket, GitHub, GitLab, etc.)
* `GIT_COMMIT` - used by Yontrack to get the commit being built
* `JOB_NAME` and `BUILD_NUMBER` - used by Yontrack to create a link to the job
* `BRANCH_NAME` - used by Yontrack to detect the branch name
* `VERSION` - used by Yontrack to detect the version (label/release name)
* `BUILD_NUMBER` - used by Yontrack to create a suffix for the build technical name

## GitHub action

> See https://github.com/nemerosa/ontrack-github-actions-cli-config/

Example:

```yaml
  - name: "Yontrack configuration"
    id: yontrack-config
    uses: nemerosa/ontrack-github-actions-cli-config@main
    env:
      YONTRACK_URL: ${{ vars.YONTRACK_URL }}
      YONTRACK_TOKEN: ${{ secrets.YONTRACK_TOKEN }}
    with:
      version: <CLI version>
```

The configuration file is expected at `.yontrack/ci.yaml` (this can be changed using the `config` parameter).

The following environment variables are passed to Yontrack:

* `GITHUB_SERVER_URL`
* `GITHUB_REPOSITORY`
* `GITHUB_REF_NAME`
* `GITHUB_RUN_ID`
* `GITHUB_RUN_NUMBER`
* `GITHUB_WORKFLOW`
* `GITHUB_EVENT_NAME`
* `GITHUB_ACTIONS`
* `GITHUB_SHA`
