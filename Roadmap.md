Here are big ideas for the future of Ontrack. No plan yet, just rough ideas
or wish lists.

## Switch to Postgresql for the database layer:

* JSON indexation / querying for properties
* "real" database
* migration to be done

## Use JPA / Hibernate for SQL queries

* caching (no existent today)
* see impact on multi Ontrack cluster

## Having pluggable extensions for Ontrack.

> Will be available in 2.20

As of v2, the _extensions_ are just plain modules, and even if they are
kind of isolated from the core, they still have to be packaged together
with the application.

The idea would be to have a pluggable system where the core Ontrack application
can be delivered, installed and then, later on, extended with real plug-ins.

Main concerns are:

* how to deal with extensions at GUI level - especially when using AngularJS?
* what plug-in framework to choose? Osgi? Micro services based on discovery?
