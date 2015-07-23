### Type of tests

* _unit tests_ are always run and should not access resources not load the application context (think: fast!)
* _integration tests_ can access resources or load the application context.
* _acceptance tests_ are run against the deployed and running application.

### Running the unit and integration tests

In order to run the _unit tests_ only:

    ./gradlew test

In order to add the _integration tests_:

    ./gradlew integrationTest

From your IDE, you can launch both unit and integration tests using the default JUnit integration.

### Acceptance tests

#### On the command line

> This requires Docker to be installed and correctly configured.

The application can be deployed on a local Docker container, running on SSL with a self signed certificate, and
tested by running all the acceptance tests:

```bash
./gradlew ciAcceptanceTest
```

When using a Docker machine, you will have to specify the Docker host:

```bash
./gradlew build
./gradlew ciAcceptanceTest -PacceptanceOntrackHost=`docker-machine ip build`
```

where `build` is the name of the Docker machine.

If the Docker container used for the tests must be kept, add the `-x ciDockerStop` to the arguments.

> To only deploy the application in a container without launching any test, you can also run `./gradlew build ciDockerStart`.

#### From the IDE

In order to develop or test acceptance tests, you might want to run them from your IDE.

1. Make sure you have a running application somewhere, either by [launching it from your IDE](Development) or by running `ciDockerStart` (see previous section).

2. Launch all, some or one test in the `ontrack-acceptance` module after having set the following system properties:

  * `ontrack.url` - the URL of the running application to test
  * `ontrack.disableSsl` - `true` if the server is running with a self signed certificate, and if you're using `https`

#### Standalone mode

For testing `ontrack` in real mode, with the application to test deployed on a remote machine, it is needed to be
able to run acceptance tests in standalone mode, without having to check the code out and to build it.

> Running the acceptance tests using the `ciAcceptanceTest` Gradle task remains the easiest way.

The acceptance tests are packaged as a standalone JAR, that contains all the dependencies.

To run the acceptance tests, you need a JDK8 and you have to run the JAR using:

```bash
java -jar ontrack-acceptance.jar <options>
```

The options are:

* `--option.url=<url>` to specify the `<url>` where `ontrack` is deployed. It defaults to http://localhost:8080
* `--option.admin=<password>` to specify the administrator password. It defaults to `admin`.
* `--option.context=<context>` can be specified several time to define the context(s) the acceptance tests are running
in (like `--option.context=production` for example). According to the context, some test can be excluded from the run.

The results of the tests is written as a JUnit XML file, `ontrack-acceptance.xml`.

### Developing tests

Unit tests are JUnit tests whose class name ends with `Test`.
Integration tests are JUnit tests whose class name ends with `IT`.
Acceptance tests are JUnit tests whose class name starts with `ACC` and are located in the `ontrack-acceptance` module.

#### Unit test context

Unit tests do not need any application context or any database.

#### Integration test context

Integration tests will usually load an application context and use an embedded database.

For commodity, those tests will inherit from the `AbstractITTestSupport` class, and more specifically:

* from `AbstractRepositoryTestSupport` for JDBC repository integration tests
* from `AbstractServiceTestSupport` for service integration tests

Configuration for the integration tests is done in the `ITConfig` class. In particular, it defines a H2 embedded in memory datasource at:

	jdbc:h2:mem:ontrack;MODE=MYSQL

This means that the integration tests _always_ run against a blank database, after it has been initialised of course.

### See also

* [[Development]]
* [[Delivery]]
