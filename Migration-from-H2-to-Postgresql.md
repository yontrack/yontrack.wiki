
The migration from [V2](Installation at DigitalOcean V2) implies a migration from a H2 embedded database to the usage of a Postgresql database.

## Downloading V2 data

```bash
# First, download the latest version of Ontrack
git clone https://github.com/nemerosa/ontrack.git
cd ontrack
# Go to the latest 2 version
git checkout 2.20.7
# Downloads the database
./gradlew -b production.gradle productionBackup
```

This creates a `backup-release-2.20-xxx.tgz` file which you need to expand:

```bash
tar zxvf backup-release-2.20-xxx.tgz
```

The following files will be needed for the migration:

* `database/data.mv.db`
* `security/secrets/master.key`
* `security/secrets/net.nemerosa.ontrack.security.EncryptionServiceImpl.encryption`

## Download the migration tool

```
curl -vL \
 http://search.maven.org/remotecontent?filepath=net/nemerosa/ontrack/ontrack-postgresql-migration/3.0.0/ontrack-postgresql-migration-3.0.0.jar \
 --output ontrack-postgresql-migration.jar
```

## Migration configuration

Create an `application.yml` file for the migration:

```yaml
ontrack:
  migration:
    cleanup: true
    skip-blob-errors: false
    skip-events: false
    h2:
      url: "jdbc:h2:./database/data”
    postgresql:
      url: "jdbc:postgresql://***/ontrack"
      username: ontrack
      password: ***
```

Replace the Postgresql host:port accordingly and also the password to access the database schema.

## Launching the migration

Run:

```bash
java -jar ontrack-postgresql-migration.jar
```

The migration logs the different set of data being migrated.

## Security files

The passwords of the built-in users and the ones used to connect to external services are encrypted.

The keys for encryption are available in the `master.key` and  `net.nemerosa.ontrack.security.EncryptionServiceImpl.encryption` files mentioned above.

They must be put in the same location on the Ontrack file system.
