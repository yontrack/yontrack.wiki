Before calling any [DSL](DSL) script, you have to configure an `Ontrack` instance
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

## See also

* [DSL](DSL)
* [DSL Usage](DSL Usage)
