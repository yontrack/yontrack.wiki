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
configuration:
  defaults:
    projects:
      properties:
        useLabel: true
        autoValidationStamps: true
    branch:
      validations:
        KDSL.ACCEPTANCE:
          tests:
            warningIfSkipped: true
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
    build:
      properties:
        gitCommit: ${env.GIT_COMMIT}
        release: ${env.VERSION}
  custom:
    - conditions:
        branch: master
      branch:
        autoVersioning: auto-versioning-master.yaml
    - conditions:
        branch: release.*
      branch:
        autoVersioning: auto-versioning-release.yaml
        validations:
          deploy-tests:
            tests:
              warningIfSkipped: true
        promotions:
          BRONZE:
            validations:
              - deploy-tests
          SILVER:
          GOLD:
        workflows: ontrack-workflows-release.yaml
    - conditions:
        branch: release.*
        env:
          - name: PATCH_REQUEST_KEY
            defined: true
      build:
        properties:
          metaInfo:
            - name: patch-request
              category: patch
              value: ${env.PATCH_REQUEST_KEY}
              link: https://jira/browser/${env.PATCH_REQUEST_KEY}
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

This GraphQL call would most often be wrapped in some CI engine specifics:

* Ontrack CLI

```shell
ontrack-cli build configure \
  --config <yaml file> \
  --env-all
```

* Jenkins pipeline step

```groovy
ontrackCliConfigureBuild(
        config: "yaml file",
        envAll: true,
)
```

* GitHub action

```yaml
- uses: nemerosa/ontrack-cli-github-action-configure-build
  with:
  config: "yaml file"
  envAll: true
```
