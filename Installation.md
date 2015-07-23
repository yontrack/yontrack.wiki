There are several ways to install Ontrack.

## Docker installation

> To be documented.

## Spring Boot installation

> To be documented.

## Ontrack @ Ontrack at DigitalOcean

[Ontrack @ Ontrack](https://ontrack.nemerosa.net) is the demonstration installation for Ontrack. Its deployment is part of the the continuous delivery pipeline of Ontrack itself.

### Preparation (only once)

Edit the `~/.gradle/gradle.properties` file and add your DigitalOcean API token:

```
digitalOceanAccessToken = xxx
```

Create the DigitalOcean droplet:

```bash
./gradlew -Ppublication productionSetup
```

This creates an `ontrack` Docker Machine.

> Note that you can copy the `~/.docker/machine/machines/ontrack` Docker Machine configuration to another host.

Make sure the local `gradle/env/prod` directory contains the following files:

* `ontrack_nemerosa_net.jks` - the Java keystore containing the certificate for the `ontrack.nemerosa.net` name
* `application-prod.yml` with SSH configuration:

```yaml
server:
  ssl:
    key-alias: server
    key-store: "config/ontrack_nemerosa_net.jks"
    key-store-password: "xxx"
```

Configure the environment:

```bash
./gradlew -Ppublication productionEnv
```

### Restoring data (if needed)

Restore the data using an existing `backup.tgz` file:

```bash
./gradlew -Ppublication productionRestore -Pbackup=<path/to/backup.tgz>
```

### Starting Ontrack

Starts a new version of Ontrack:

```bash
./gradlew -Ppublication productionUpgrade -PontrackVersion=2.13.4
```

## See also

* [Development](Development)
* [Delivery](Delivery)
