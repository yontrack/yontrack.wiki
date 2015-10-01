In some cases, like when using the [Ontrack Jenkins plug-in](https://github.com/nemerosa/ontrack-jenkins), you can
just write some Ontrack DSL to use it, because the configuration would have been done for you.

In some other cases, you have to set-up the Ontrack DSL environment yourself.

## Embedded

You can embed the Ontrack DSL in your own code by importing it.

Using Maven:

```xml
<dependencies>
   <groupId>net.nemerosa.ontrack</groupId>
   <artifactId>ontrack-dsl</artifactId>
   <version>2.14.3</version>
</dependencies>
```

Using Gradle:

```groovy
compile 'net.nemerosa.ontrack:ontrack-dsl:2.14.3'
```

## Standalone shell

Future versions of [Ontrack](https://github.com/nemerosa/ontrack/issues/198) will have a standalone executable
JAR that you can call from the shell.

## See also

* [DSL](DSL)
* [DSL Connection](DSL Connection)
