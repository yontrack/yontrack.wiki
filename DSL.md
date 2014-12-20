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

### Branch

Properties:

* `id` - branch id
* `project` - project name
* `name` - branch name
* `description` - branch description

Methods:

* `PromotionLevel promotionLevel(String name, String description)` - creates a promotion level
* `ValidationStamp validationStamp(String name, String description)` - creates a validation stamp
* `Build build(String name, String description)` - creates a build
* `List<Build> filter(String filterType, Map<String, ?> filterConfig)` - runs any filter and returns the list of corresponding builds
* `List<Build> standardFilter(Map<String, ?> filterConfig)` - runs a standard filter
* `List<Build> getLastPromotedBuilds()` - runs the "last promoted builds" filter
* `def template(Closure closure)` - configure the branch as a template definition - see _Template definition_ below
* `Branch instance(String sourceName, Map<String, String> params)` - creates a new branch from this branch template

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

### Configuration

* `def gitHub(Map<String, ?> parameters, String name)` - creates a GitHub configuration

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
