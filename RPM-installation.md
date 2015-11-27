You can install Ontrack using a RPM file you can download from the [releases](https://github.com/nemerosa/ontrack/releases/) page.

The RPM is available starting from version 2.15.2 and has been tested on CentOS 6.7 and CentOS 7.1.

> Note that this has not been tested on CentOS 5.x since the JDK8 is not available for this platform.

## Installation

```bash
rpm -i ontrack.rpm
```

## Directories

| Directory | Description |
|-----------|-------------|
| `/opt/ontrack` | Binaries and scripts |
| `/usr/lib/ontrack` | Working and configuration directory |
| `/var/log/ontrack` | Logging directory |

## Configuration

You can optionally create an `application.yml` configuration file in `/usr/lib/ontrack`. For example, to customise the port Ontrack is running on:

```yaml
server:
  port: 9080
```

## Startup

Ontrack is installed as a service using `/etc/init.d/ontrack`.

```bash
# Starting Ontrack
service ontrack start
# Status of Ontrack
service ontrack status
# Stopping Ontrack
service ontrack stop
```

## Upgrade

```bash
# Stopping Ontrack
sudo service ontrack stop
# Updating
sudo rpm --upgrade ontrack.rpm
# Starting Ontrack
sudo service ontrack start
```

## See also

* [Installation](Installation)
