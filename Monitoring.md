Ontrack is based on [Spring Boot](http://projects.spring.io/spring-boot/) and exports metrics and health indicators that can be used to monitor the status of the applications.

## Health

> Available from version 2.6

The `/manage/health` end point provides a JSON tree which indicates the status of all connected systems: JIRA, Jenkins, Subversion repositories, Git repositories and GitHub.

Note than an administrator can have access to this information as a dashboard in the _Admin console_ (accessible through the user menu).

## Metrics

> Available from version 2.6

The default Spring Boot metrics, plus specific ones for Ontrack, are accessible at the `/manage/metrics` end point.

Additionally, Ontrack can also export those metrics to a [Graphite](http://graphite.wikidot.com/) or [InfluxDB](https://influxdb.com/) back-end, to be displayed, for example, by [Grafana](http://grafana.org/).

### Export to Graphite

The following options must be passed to Ontrack, either on the command line or in a local `application.yml` file:

* `ontrack.metrics.graphite.host` (required to enable Graphite export) host name or IP of the Graphite backend
* `ontrack.metrics.graphite.port` (defaults to `2003`) port of the Graphite backend
* `ontrack.metrics.graphite.period` (defaults to `60`) interval (in seconds) at which the data is sent to Graphite

For example, the following `application.yml` enables export to the `graphite` host:

```yaml
ontrack:
   metrics:
      graphite:
         host: graphite
```

### Export to InfluxDB

> Since version 2.16.6

The following options must be passed to Ontrack, either on the command line or in a local `application.yml` file:

* `ontrack.metrics.influxdb.host` (required to enable InfluxDB export) host name or IP of the InfluxDB backend
* `ontrack.metrics.influxdb.port` (defaults to `8086`) port of the InfluxDB backend
* `ontrack.metrics.influxdb.user` (defaults to `root`) user used to connect to InfluxDB
* `ontrack.metrics.influxdb.password` (defaults to `root`) password used to connect to InfluxDB
* `ontrack.metrics.influxdb.database` (defaults to `ontrack`) name of the database in InfluxDB to send metrics to
* `ontrack.metrics.influxdb.period` (defaults to `60`) interval (in seconds) at which the data is sent to InfluxDB

For example, the following `application.yml` enables export to the `influxdb` host:

```yaml
ontrack:
   metrics:
      influxdb:
         host: influxdb
```

### Grafana dashboard

You can [download this sample dashboard](https://raw.githubusercontent.com/nemerosa/ontrack/master/doc/grafana.json) as a starting point for defining an Ontrack monitoring system in Grafana:

1. download the [grafana.json](https://raw.githubusercontent.com/nemerosa/ontrack/master/doc/grafana.json) JSON file
1. import it in Grafana

### List of metrics

Provided by Spring Boot:

* [system metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-system-metrics)
* [datasource metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-datasource-metrics)
* [session metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-session-metrics)
* [HTTP responses](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-metrics)

Provided by Ontrack:

* `job-category.Category.*` - [timer metrics](https://dropwizard.github.io/metrics/3.1.0/manual/core/#timers) for the jobs in a given category (for example: `ontrack.counter.job-category.SVNIndexLatest`)
* `job.*` - [timer metrics](https://dropwizard.github.io/metrics/3.1.0/manual/core/#timers) for all the jobs
* `gauge.jobs` - total number of jobs
* `gauge.jobs.running` - number of running jobs
* `gauge.jobs.disabled` - number of disabled jobs
* `gauge.jobs.error` - number of jobs in error
* `gauge.jobs.<category>` - total number of jobs for a given category
* `gauge.jobs.<category>.running` - number of running jobs for a given category
* `gauge.jobs.<category>.disabled` - number of disabled jobs for a given category
* `gauge.jobs.<category>.error` - number of jobs in error for a given category
* ~~`counter.job-category.Category.count` - number of _running_ jobs in this category~~ - deprecated since 2.18
* ~~`counter.job.count` - number of _running_ jobs~~ - deprecated since 2.18

Entity metrics (_version 2.17 only_):

* `gauge.entity.project` - number of projects
* `gauge.entity.branch` - number of branches
* `gauge.entity.build` - number of builds
* `gauge.entity.promotionLevel` - number of promotion levels
* `gauge.entity.promotionRun` - number of promotion runs
* `gauge.entity.validationStamp` - number of validation stamps
* `gauge.entity.validationRun` - number of validation runs
* `gauge.entity.validationRunStatus` - number of validation run statuses
* `gauge.entity.property` - number of properties attached to the entities
* `gauge.entity.event` - number of generated events

Application errors metrics (_version 2.17_ only):

* `counter.errors` - number of errors which have occurred in Ontrack - using a derivative of this value can help having an idea of the frequency of errors
* `counter.errors.*` - number of errors for a given category, like `GitService` or `UIErrorHandler`)

## See also

* [Usage](Usage)
* [Metrics with Docker](Installation using Docker)
