Ontrack can be downloaded as a JAR and started as a Spring Boot application.

1. Download the JAR from the [Ontrack release page](https://github.com/nemerosa/ontrack/releases)
1. Start it using `java -jar ontrack.jar` with the following options:
  * `--spring.profiles.active=prod` - _required_ - active the `prod` profile
  * `--spring.datasource.url=jdbc:h2:/var/ontrack/data/database/data` or `--spring.datasource.url=jdbc:h2:./database/data` to specify the location of the H2 database files - _required_

Options can also be specified in an `application.yml` file in the working directory.

For example:

```yaml
spring:
   profiles:
      active: prod
   datasource:
      url: "jdbc:h2:/var/ontrack/data/database/data"
```

### See also

* [Installation](Installation)
* [Development](Development)
* [Delivery](Delivery)
