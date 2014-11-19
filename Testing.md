### Type of tests

* _unit tests_ are always run. Unit tests should not access resources not load the application context (think: fast!)
* _integration tests_ are run using the `integrationTest` task. They can access resources or load the application context
* _acceptance tests_ are run using the `acceptanceTest` task and are hosted in the `ontrack-acceptance` module. They can be run in _local_, _docker_ or _remote_ mode.

### Running the tests locally

In order to run the _unit tests_ only:

    ./gradlew test
    
In order to add the _integration tests_:

    ./gradlew integrationTest
    
The acceptance tests need to run against a _deployed_ instance of _ontrack_. The `ontrack.url` system property or
`ONTRACK_URL` environment variable must be set to the base URL of the deployed application.

For example, to test against the application deployed at http://localhost:8080

    ./gradlew acceptanceTest -Dontrack.url=http://localhost:8080

### Local acceptance tests

Additionally, it is possible to launch automatically a local server on port 9999 by using the 
`localAcceptanceTest` task:
 
    ./gradlew build localAcceptanceTest

This task will:

1. get the `ontrack-ui` executable JAR
1. run the `ontrack-ui` executable JAR with the `acceptance` Spring profile
1. run the acceptance tests on this local server, at URL http://localhost:9999 (see below)
1. shutdown the local server

Note that it is required that the `build` task is executed before.

The port can be configured using the `ontrackPort` Gradle property (for example: `-PontrackPort=8081`).

### Docker acceptance tests

In order to test Ontrack in real conditions, with the application being hosted behind a SSL nginx proxy,
one can use Docker.

Install Docker or Boot2Docker (for MacOS or Windows).

Make sure to build the application, by using either:

	./gradlew build
	
or:

	./gradlew release

Then, just run the test by using:

	cd ontrack-delivery
	./dev-docker-acceptance.sh

This will:

1. get the Ontrack JAR file and Ontrack Acceptance JAR from your workspace
1. setup some Docker containers for running Ontrack and a nginx proxy
1. run the acceptance tests against the nginx proxy
1. remove the containers

If you want to keep the containers after the tests have been run, just add the `--keep` flag.

If you just want to setup the containers, without running the acceptance tests, just add the `--dry-run` flag.

### Remote acceptance tests

To run the acceptance tests against a remote server, you can either use:

	./gradlew acceptanceTest -Dontrack.url=https://host

or:

	./gradlew build
	# or ./gradlew :ontrack-acceptance:build
	cd ontrack-delivery
	./acceptance.sh --ontrack-url=https://host --jar=../ontrack-acceptance/build/libs/ontrack-acceptance-*.jar

An `ontrack-acceptance.xml` JUnit XML file will be created locally.

Note that the test can be configured with the following optional flags:

* `--no-ssl` - if the remote application is accessible through https without a proper certificate, this will disable SSL checks
* `--ontrack-password` - to set the password of the `admin` user for some tests
* `--ontrack-context` - set to `production` to enable only production-ready tests (tests that do not change any state)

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