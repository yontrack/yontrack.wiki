#### Jenkins build property

For a `Build` only:

* `def jenkinsBuild(String configuration, String job, int buildNumber)` - sets the _Jenkins build property_ on an existing build. For example:

```groovy
// Creates a Jenkins configuration
ontrack.configure {
   jenkins 'Local', 'http://localhost:8080/jenkins'
}
// Associates an existing build to a Jenkins build
ontrack.build('project', 'branch', 'build').properties {
   jenkinsBuild 'Local', 'MyJob', 12
}
```

* `def getJenkinsBuild()` - gets the _Jenkins build property_ on an existing build. See the sample below for its properties:

```groovy
def property = ontrack.build('project', 'branch', 'build').properties.jenkinsBuild
println property.configuration.name // Name of the Jenkins configuration in Ontrack
println property.configuration.url // URL of the Jenkins configuration
println property.job // Jenkins job name
println property.build // Build number (integer)
```

Note that [folders](https://wiki.jenkins-ci.org/display/JENKINS/CloudBees+Folders+Plugin) are supported by given the full job name. For example, the job name to give to the job in _A > B > C_ would be `A/job/B/job/C`.

[Go back to the DSL](DSL)
