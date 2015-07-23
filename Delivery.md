### Official versions

Official releases for Ontrack are available at:

* [GitHub](https://github.com/nemerosa/ontrack/releases) for the JAR packages
* [Docker Hub](https://registry.hub.docker.com/nemerosa/ontrack) for the Docker images

See the [Installation](Installation) documentation to know how to install them.

### Creating a package for delivery

At the root, just run:

```bash
./gradlew \
   clean \
   test \
   integrationTest \
   dockerLatest \
   build
```

This will create:

* a `ontrack-ui.jar`
* a `nemerosa/ontrack:latest` Docker image in your local registry

> If you're not interested in having a Docker image, just omit the `dockerLatest` task.

### Versioning

The version of the Ontrack project is computed automatically from the current SCM state, using the [Gradle Versioning plug-in](https://github.com/nemerosa/versioning).

### Deploying in production

See the [Installation](Installation) documentation.

### See also

* [[Testing]]
* [[Development]]
* [[Certificates]]
* [[Installation]]
