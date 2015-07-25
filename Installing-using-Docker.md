Ontrack is distributed as a Docker image on the [Docker Hub](https://hub.docker.com/), as `nemerosa/ontrack`.

[Docker Compose](http://docs.docker.com/compose/) can be used to deploy Ontrack using your Docker client.

### Overview

The Ontrack image exposes the port 443.

> :warning: Port 8080 is exposed only starting from version 2.14.

Two volumes are defined:

* `/var/ontrack/data` - contains the data for Ontrack (files & database) but also the log files. This is typically provided through a data volume container.
* `/var/ontrack/conf` - contains the configuration files for Ontrack (see later).

### Configuration

The configuration directory will typically contain an `application.yml` to define the connection parameters.

> This configuration is optional.

```yaml
# SSL configuration
server:
  port: 443
  ssl:
    enabled: true
    key-alias: server
    key-store: "config/ontrack_nemerosa_net.jks"
    key-store-password: ***
```

### See also

* [Installation](Installation)
* [Development](Development)
* [Delivery](Delivery)
