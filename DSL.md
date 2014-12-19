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

## See also

* The [Ontrack Jenkins plug-in](https://github.com/nemerosa/ontrack-jenkins)
