Ontrack has scripts which allow an easy installation on [DigitalOcean](https://www.digitalocean.com/).

> For the installation of the version 2 of Ontrack, see this [documentation](Installation at DigitalOcean V2) instead.

Ontrack itself is deployed there, as a [demonstration installation](https://ontrack.nemerosa.net). Its deployment is part of the the continuous delivery pipeline of Ontrack.

> All the data examples are applicable for [Ontrack @ Ontrack]((https://ontrack.nemerosa.net) and must be adapted for your own situation.

### Preparation (only once)

Clone the latest version of Ontrack and switch to the version you want to install:

```bash
git checkout 3.0.0
```

The [Docker Machine](https://docs.docker.com/machine/) must be installed.

Edit the `~/.gradle/gradle.properties` file and add the following information.

```bash
# Your DigitalOcean token
digitalOceanAccessToken = xxx
# Name of the Docker Machine to create locally
# It will also be used as the droplet name
productionMachine = ontrack
# Digital Ocean region where to create the droplet
productionRegion = fra1
# Relative location (can be absolute) of the production
# configuration files
productionConf = gradle/env/prod
# Final URL of the production server
# Used for acceptance testing only
productionUrl = https://ontrack.nemerosa.net
# Password for the `ontrack` user of the Postgresql database
productionPostgresqlPassword = xxx
```

Create the DigitalOcean droplet:

```bash
./gradlew -b production.gradle productionSetup
```

This creates an `ontrack` Docker Machine. An IP will be assigned to it, and this is the moment to configure your DNS if you have a domain to assign to it.

> Note that you can copy the `~/.docker/machine/machines/ontrack` Docker Machine configuration to another host.

Make sure the local `gradle/env/prod` directory (configured as `productionConf`) contains the following files:

* `ontrack_nemerosa_net.jks` - the Java keystore containing the certificate for the `ontrack.nemerosa.net` name
* `application-prod.yml` with SSH configuration:

```yaml
server:
  ssl:
    key-alias: server
    key-store: "config/ontrack_nemerosa_net.jks"
    key-store-password: "xxx"
```

> This must of course be adapted to your own environment!

Configure the environment of the production server:

```bash
./gradlew -b production.gradle productionEnv
```

This will upload the production configuration files onto the droplet.

### Installing or updating Ontrack

Starts a new version of Ontrack:

```bash
./gradlew -b production.gradle productionUpgrade -PontrackVersion=3.0.0
```

### Running tests

In order to validate the installation, you should run:

```bash
./gradlew -b production.gradle productionTest
```

This command relies on the `productionUrl` parameter being correctly configured.

### Accessing the logs

Logs can be accessed using Docker commands. If `ontrack` is the name of the Docker Machine, then:

```bash
# Displays the log in real time
docker logs -f `docker-machine config ontrack` ontrack
# Downloads the log in a ontrack.log file
docker logs `docker-machine config ontrack` ontrack > ontrack.log
```

### Backup

See above at _Backing up the data_.

## Migration from V2

See [Migration from H2 to Postgresql](Migration from H2 to Postgresql).

## See also

* [Installation](Installation)
* [Migration from H2 to Postgresql](Migration from H2 to Postgresql)
