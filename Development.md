### Environment set-up

Following tools must be installed before you can start coding with Ontrack:

* JDK8u25 or better

### Building locally

> Make sure your `JAVA_HOME` environment variable points to a JDK 8 (build 25 minimum).

```bash
./gradlew clean build integrationTest
```

### Launching the application

Prepare the Web resources by launching:

```bash
./gradlew dev
```

In order to launch the application, run the `net.nemerosa.ontrack.boot.Application` class with `--spring.profiles.active=dev` as argument.

The application is then available at http://localhost:8080

### Reload of web resources

If you develop on the web side, you can enable a [LiveReload](http://livereload.com/) watch on the web resources:

```bash
./gradlew watch
```

Upon a change in the web resources, the browser page will be reloaded automatically.

### Running the tests

See [Testing](Testing).

### Integration with IDE

#### With Intellij

* in `Build, Execution, Deployment > Compiler > Annotation Processors`, check `Enable annotation processing`
* a nice to have in to install the Lombok plugin

### See also

* [[Contribute]]
* [[Testing]]
* [[Delivery]]
* [[Technology]]
* [[Architecture]]
* [[Development glossary]]
