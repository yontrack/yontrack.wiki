Ontrack provides several ways of interaction:

* the graphical user interface (GUI)
* the REST API (UI - also used internally by the GUI)
* the Domain Specific Language (DSL)

Using the DSL, you can write script files which interact remotely with your Ontrack instance.

## Utilisation modes

In some cases, like when using the [Ontrack Jenkins plug-in](https://github.com/nemerosa/ontrack-jenkins), you can
just write some Ontrack DSL to use it, because the configuration would have been done for you.

In some other cases, you have to set-up the Ontrack DSL environment yourself.

### Standalone shell

Future versions of [Ontrack](https://github.com/nemerosa/ontrack/issues/198) will have a standalone executable
JAR that you can call from the shell.

### Embedded

You can embed the Ontrack DSL in your own code by importing it.

Using Maven:

```xml
<dependencies>
   <groupId>net.nemerosa.ontrack</groupId>
   <artifactId>ontrack-dsl</artifactId>
   <version>2.1.0</version>
</dependencies>
```

Using Gradle:

```groovy
compile 'net.nemerosa.ontrack:ontrack-dsl:2.1.0'
```

## Configuration

Before calling any DSL script, you have to configure an `Ontrack` instance
which will connect to your remote Ontrack location:

```java
import net.nemerosa.ontrack.dsl.*;

String url = "http://localhost:8080";
String user = "admin";
String password = "admin";

Ontrack ontrack = OntrackConnection.create(url)
   // Logging
   .logger(new OTHttpClientLogger() {
      public void trace(String message) {
         System.out.println(message);
      }
   })
   // Authentication
   .authenticate(user, password)
   // OK
   .build();
```

## Calling the DSL

The Ontrack DSL is expressed through Groovy and can be called using the `GroovyShell`:

```java
import groovy.lang.Binding;
import groovy.lang.GroovyShell;

Ontrack ontrack = ...

Map<String, Object> values = new HashMap<>();
values.put("ontrack", ontrack);
Binding binding = new Binding(values);

GroovyShell shell = new GroovyShell(binding);

Object shellResult = shell.evaluate(script);
```

## Ontrack DSL description

### Ontrack

The `Ontrack` object, usually bound to the `ontrack` identifier, has the following methods:

* `Project project(name)` - Gets a project by its name, or creates it if it does not exist
* `Project project(name, config)` - Gets a project by its name, or creates it if it does not exist, and applies the `config` closure to the project
* `Branch branch(project, branch)` - gets an existing branch using its project name and its name
* `PromotionLevel promotionLevel(project, branch, promotionLevel)` - gets an existing promotion level
* `ValidationStamp validationStamp(project, branch, validationStamp)` - gets an existing validation stamp
* `Build build(project, branch, build)` - gets an existing build
* `configure(config)` - configure Ontrack using the `config` closure - see `Configuration` below

### Project

Properties:

* `id` - project id
* `name` - project name
* `description` - project description

Methods:

* `def call(Closure closure)` - configuration of the project. For example:

```groovy
// Getting a project
def project = ontrack.project('project')
project {
   // Creates a branch for the project
   branch('1.0')
}
```

* `Branch branch(String name)` - creates a branch for the project
* `Branch branch(String name, Closure closure)` - creates a branch and configures it
* `def properties(Closure)` - configures the properties - see _Properties_ below
* `ProjectEntityProperties properties()` - access to the properties - see _Properties_ below
* `List<Build> search(Map form)` - search for builds in the project. Possible options are:
  * `maximumCount` - maximum number of results to return (defaults to 10)
  * `branchName` - regular expression for the branch a build belong to (default to none)
  * `buildName` - regular expression for the build name (defaults to none)
  * `promotionName` - name of a promotion level a build is promoted to (defaults to none)
  * `validationStampName` - name of a validation stamp a build has been validated
  to with status `PASSED` (defaults to none)

Example of build searches:

```groovy
def project = ontrack.project('project', 'branch')
// List of last builds
def builds = project.search()
// Last build only
def build = project.search(maximumCount: 1)[0]
// Last build promoted to BRONZE
def build = project.search(promotionName: 'BRONZE', maximumCount: 1)[0]
```  

### Branch

Properties:

* `id` - branch id
* `project` - project name
* `name` - branch name
* `description` - branch description

Methods:

* `def call(Closure closure)` - configures the branch
* `PromotionLevel promotionLevel(String name, String description)` - creates a promotion level
* `ValidationStamp validationStamp(String name, String description)` - creates a validation stamp
* `Build build(String name, String description)` - creates a build
* `List<Build> filter(String filterType, Map<String, ?> filterConfig)` - runs any filter and returns the list of corresponding builds
* `List<Build> standardFilter(Map<String, ?> filterConfig)` - runs a standard filter
* `List<Build> getLastPromotedBuilds()` - runs the "last promoted builds" filter
* `def template(Closure closure)` - configure the branch as a template definition - see _Template definition_ below
* `Branch instance(String sourceName, Map<String, String> params)` - creates or updates a new branch from this branch template - see _Template definition_ below
* `def sync()` - synchronises the branch template with its associated instances. Will fail if this branch is not a template
* `def properties(Closure)` - configures the properties - see _Properties_ below
* `ProjectEntityProperties properties()` - access to the properties - see _Properties_ below

### Build


Properties:

* `id` - build id
* `project` - project name
* `branch` - branch name
* `name` - build name
* `description` - build description

Methods:

* `Build promote(String promotion)` - promotes this build to the given promotion level
* `Build validate(String validationStamp, String validationStampStatus)` - validates the build using the given validation stamp and status - possible values for the status are: `PASSED`, `FAILED`, `DEFECTIVE`, `EXPLAINED`, `FIXED`, `INTERRUPTED`, `INVESTIGATING`, `WARNING`

### Promotion level

Properties:

* `id` - promotion level id
* `project` - promotion level project name
* `branch` - promotion level branch name
* `name` - promotion level name
* `image` - promotion level image (see below, at _Images and documents_)

Methods:

* `def image(Object o)` or `def image(Object o, String contentType)` - sets the image for the promotion level (see below, at _Images and documents_)

### Validation stamp

Properties:

* `id` - validation stamp id
* `project` - validation stamp project name
* `branch` - validation stamp branch name
* `name` - validation stamp name
* `image` - validation stamp image (see below, at _Images and documents_)

Methods:

* `def image(Object o)` or `def image(Object o, String contentType)` - sets the image for the validation stamp (see below, at _Images and documents_)

### Images and documents

Some resources can be associated with images (like promotion levels and validation stamps) and some documents can be downloaded.

When uploading a document or an image, the DSL will accept any object (see below), optionally associated with a MIME content type (the content type is either read from the source object or defaults to `image/png`).

The object can be any of:

* a `URL` object - the MIME type and the binary content will be downloaded using the URL - the URL must be accessible anonymously
* a `File` object - the binary content is read from the file and the MIME type must be provided
* a valid URL string - same as an `URL` - see above
* a file path - same as a `File` - see above

For example:

```groovy
ontrack.project('project') {
   branch('branch') {
      promotionLevel('COPPER', 'Copper promotion') {
         image '/path/to/local/file.png', 'image/png'
      }
   }
}
```

Document and image downloads return a `Document` object with has two properties:

* `content` - byte array
* `type` - MIME content type

For example, to store a promotion level's image into a file:

```groovy
File file = ...
def promotionLevel = ontrack.promotionLevel('project', 'branch', 'COPPER')
file.bytes = promotionLevel.image.content
```

### Template definition

Using the `template(Closure)` method on a branch, one can define the template definition for a branch.

For example:

```groovy
template {
   parameter 'gitBranch', 'Name of the Git branch', 'release/${sourceName}'
   fixedSource '1.0', '1.1'
}
```

* `def parameter(String name, String description = '', String expression = '')` — defines a parameter for the template, with an optional expression based on a source name

* `def fixedSource(String... names)` — sets a synchronisation source on the template, based on a fixed list of names

You can then use this branch definition in order to generate or update branches from it:

```groovy
// Create a template
ontrack.branch('project', 'template') {
   template {
      parameter 'gitBranch', 'Name of the Git branch', 'release/${sourceName}'
   }
}
// Creates or updates the TEST instance
ontrack.branch('project', 'template').instance 'TEST', [
   gitBranch: 'my-branch'
]
```

### Configuration

* `def gitHub(Map<String, ?> parameters, String name)` - creates a GitHub configuration

* `def jenkins(String name, String url, String user = '', String password = '')` - creates a Jenkins configuration

### Properties

The `ProjectEntityProperties` returned by the `properties()` method have the following methods, but most of time, specific DSL will be used (see after the list of methods below):

* `def property(String type, data)` - sets or edits the value for the property of type `type`
* `def property(String type)` - gets the value for a property. Fails if the property is not defined

#### GitHub project

`def gitHub(String name)` - in `Project` only.

Associates the project with the GitHub configuration with the given `name`.

#### Git branch

`def gitBranch(String branch, Map<String, ?> params = [:])` - in `Branch` only.

Defines the Git properties for an Ontrack branch. `branch` is the name of the Git branch. Possible parameters are:

* `buildCommitLink.id` & `buildCommitLink.data` are the definition of the link between the Ontrack builds and the Git commits. See the samples below.

* `override` - `true` or `false` - defines if the synchronisation overrides or not the existing builds (defaults to `false`)
* `buildTagInterval` - interval in minutes between each synchronisation between the builds and Git branch. 0 (default) to disable. Note that not all build commit links allow for synchronisation

Examples:

* for a branch whose build names are long commits (the default):

```groovy
ontrack.branch('project') {
   branch('1.0') {
      properties {
         gitBranch 'release/1.0'
      }
   }
}
```

* for a branch whose build names are short commits:

```groovy
ontrack.branch('project') {
   branch('1.0') {
      properties {
         gitBranch 'release/1.0', [
            buildCommitLink: [
               id: 'commit',
               data: [
                  abbreviated: true
               ]
            ]
         ]
      }
   }
}
```

* for a branch whose build names are associated to Git tags following a given pattern

```groovy
ontrack.branch('project') {
   branch('1.0') {
      properties {
         gitBranch 'release/1.0', [
            buildCommitLink: [
               id: 'tagPattern',
               data: [
                  pattern: '1.0.*'
               ]
            ]
         ]
      }
   }
}
```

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

#### Label / release

A label or release can be attached to a build using:

`def label(String name)`

For example:

```groovy
ontrack.build('project', 'branch', 'build').properties {
   label 'RC1'
}
```

To get the label associated with a build:

```groovy
def name = ontrack.build('project', 'branch', 'build').properties.label
assert name == 'RC1'
```

## DSL samples

Creating a build:

```groovy
ontrack.branch('project', 'branch').build('1', 'Build 1')
```

Promoting a build:

```groovy
ontrack.build('project', '1', '134').promote('COPPER')
```

Validating a build:

```groovy
ontrack.build('project', '1', '134').validate('SMOKETEST', 'PASSED')
```

Getting the last promoted build:

```groovy
def buildName = ontrack.branch('project', 'branch').lastPromotedBuilds[0].name
```

Getting the last build of a given promotion:

```groovy
def branch = ontrack.branch('project', 'branch')
def builds = branch.standardFilter withPromotionLevel: 'BRONZE'
def buildName = builds[0].name
```

Configuring a whole branch:

```groovy
ontrack.project('project') {
   branch('1.0') {
      promotionLevel 'COPPER', 'Copper promotion'
      promotionLevel 'BRONZE', 'Bronze promotion'
      validationStamp 'SMOKE', 'Smoke tests'
   }
}
```

Creating a branch template and an instance out of it:

```groovy
// Branch template definition
ontrack.project(project) {
   properties {
      gitHub 'ontrack'
   }
   branch('template') {
      promotionLevel 'COPPER', 'Copper promotion'
      promotionLevel 'BRONZE', 'Bronze promotion'
      validationStamp 'SMOKE', 'Smoke tests'
      // Git branch
      properties {
         gitBranch '${gitBranch}'
      }
      // Template definition
      template {
         parameter 'gitBranch', 'Name of the Git branch'
      }
   }
}
// Creates a template instance
ontrack.branch(project, 'template').instance 'TEST', [
   gitBranch: 'feature/test'
]
```

## See also

* The [Ontrack Jenkins plug-in](https://github.com/nemerosa/ontrack-jenkins)
