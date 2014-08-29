## Requirements

* Ubuntu or equivalent

## Prerequisites

### JDK

Install the latest version of the JDK 8:

```bash
sudo add-apt-repository ppa:webupd8team/java -y
sudo apt-get update
sudo apt-get install oracle-java8-installer
sudo apt-get install oracle-java8-set-default
```

### Git

```bash
sudo apt-get install git
```

## Installation setup

Create a `ontrack` user:

```bash
sudo adduser ontrack
```

Create a `/opt/ontrack` directory for it:

```bash
sudo mkdir -p /opt/ontrack
sudo chown ontrack:ontrack /opt/ontrack
```

## Installation

Download the latest version (JAR file) in `/opt/ontrack` and rename it as `ontrack.jar`:

```bash
export VERSION=2.0.0-beta-1-15
sudo curl --fail --location https://github.com/nemerosa/ontrack/releases/download/${VERSION}/ontrack-ui-${VERSION}.jar \
 --output /opt/ontrack/ontrack.jar
```

## Configuration

Create a `/opt/ontrack/application.properties` file with the following content:

```
# Base URL
ontrack.url=...

# Datasource
spring.datasource.url=jdbc:h2:/opt/ontrack/database/data;MODE=MYSQL
spring.datasource.username=ontrack
spring.datasource.password=ontrack
```

where `ontrack.url` is the end point for your URL, typically `http://yourhost:8080`.

## Startup

```bash
su --command \
  'cd /opt/ontrack; java -jar ontrack.jar --spring.profiles.active=prod --logging.path=log/ > /dev/null &' \
  ontrack
```
