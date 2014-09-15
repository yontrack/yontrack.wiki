### Creating a package for delivery

At the root, just run:

    ./gradlew clean integrationTest build localAcceptanceTest
    ./gradlew clean release -x test

The `acceptanceTest` phase is there just to make sure the application is OK.

### Versioning

The base version for the application is stored as `projectVersion` in the `gradle.properties` file. This version
must be changed manually and should follow the rules of [semantic versioning](http://semver.org).

When running for a development environment, the version to be created will be `<projectVersion>-DEV`. This is
normally _not_ suitable for delivery.

In a continuous delivery environment, the _BUILD_NUMBER_ environment variable must be available. In this case,
the version will be `<projectVersion>-<buildNumber>`. A tag will also be created using the version as a name. In
case of success, the tag should be pushed together with the delivery of the `ontrack-ui` executable JAR file.

The details about the versioning are available in the `gradle/versioning.gradle` file.

### Releasing

Releasing `ontrack` is done by selecting a _package_. Packages for `ontrack` are created continuously by following the pipeline below:

* quick check: incremental compilation and unit tests
* acceptance tests: clean build and running the acceptance tests on a local and temporary environment
* package:
  * creation of a tag (`2.0.x-build`)
  * archiving of the deployable JAR locally
  * creation of a _build_ in ontrack @ ontrack

The package management and the tag creation are dealt with in the `build.gradle` file using the `release` task.

Once a package is deemed eligible for a _release_, the following automated procedure is executed:

* creation of a _GitHub release_ using the tag name
* uploading the deployable JAR as an asset for this release
* getting the change log between the build being promoted and the last promoted one
* setting the _RELEASE_ promotion level to this build in ontrack @ ontrack
* setting the change log as a description for the release on GitHub

### See also

* [[Testing]]
* [[Development]]
* [[Certificates]]
* [[Restarting ontrack]]