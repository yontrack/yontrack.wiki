You can install Ontrack using a Debian file (`.deb`) you can download from the [releases](https://github.com/nemerosa/ontrack/releases/) page.

The Debian installation package is available starting from version 2.15.2 and has been tested on Ubuntu Vivid.

## Installation

```bash
dpkg -i ontrack.deb
```

## Directories

| Directory | Description |
|-----------|-------------|
| `/opt/ontrack` | Binaries and scripts |
| `/usr/lib/ontrack` | Working directory |
| `/var/log/ontrack` | Logging directory |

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

## See also

* [Installation](Installation)
