Ontrack is based on [Spring Boot](http://projects.spring.io/spring-boot/) and exports metrics and health indicators that can be used to monitor the status of the applications.

## Health

> Available from version 2.6

The `/manage/health` end point provides a JSON tree which indicates the status of all connected systems: JIRA, Jenkins, Subversion repositories, Git repositories and GitHub.

Note than an administrator can have access to this information as a dashboard in the _Admin console_ (accessible through the user menu).

## Metrics

> Available from version 2.6

The default Spring Boot metrics, plus specific ones for Ontrack, are accessible at the `/manage/metrics` end point.

Additionally, Ontrack can also export those metrics to a [Graphite](http://graphite.wikidot.com/) back-end, to be displayed, for example, by [Grafana](http://grafana.org/).

### Export to Graphite

The following options must be passed to Ontrack, either on the command line (`--option=...`) or in a local `application.properties` file (`option=...`):

* `ontrack.config.graphite-host` (required) host name or IP of the Graphite backend
* `ontrack.config.graphite-port` (defaults to `2003`) port of the Graphite backend
* `ontrack.config.metrics-period` (defaults to `60`) interval (in seconds) at which the data is sent to Graphite

### List of metrics

Provided by Spring Boot:

* [system metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-system-metrics)
* [datasource metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-datasource-metrics)
* [session metrics](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-session-metrics)
* [HTTP responses](http://docs.spring.io/spring-boot/docs/1.2.2.RELEASE/reference/htmlsingle/#production-ready-metrics)

Provided by Ontrack:

* `ontrack.job-category.Category.*` - [timer metrics](https://dropwizard.github.io/metrics/3.1.0/manual/core/#timers) for the jobs in a given category (for example: `ontrack.counter.job-category.SVNIndexLatest`)
* `ontrack.job.*` - [timer metrics](https://dropwizard.github.io/metrics/3.1.0/manual/core/#timers) for all the jobs
* `ontrack.counter.job-category.Category.count` - number of _running_ jobs in this category
* `ontrack.counter.job.count` - number of _running_ jobs

Entity metrics (_version 2.7 only_):

* `counter.entity.project` - number of projects
* `counter.entity.branch` - number of branches
* `counter.entity.build` - number of builds
* `counter.entity.promotionLevel` - number of promotion levels
* `counter.entity.promotionRun` - number of promotion runs
* `counter.entity.validationStamp` - number of validation stamps
* `counter.entity.validationRun` - number of validation runs
* `counter.entity.validationRunStatus` - number of validation run statuses
* `counter.entity.property` - number of properties attached to the entities
* `counter.entity.event` - number of generated events

## See also

* [[Usage]]
