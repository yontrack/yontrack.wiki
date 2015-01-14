Here are big ideas for the future of Ontrack. No plan yet, just rough ideas
or wish lists.

### Having pluggable extensions for Ontrack.

As of v2, the _extensions_ are just plain modules, and even if they are
kind of isolated from the core, they still have to be packaged together
with the application.

The idea would be to have a pluggable system where the core Ontrack application
can be delivered, installed and then, later on, extended with real plug-ins.

Main concerns are:

* how to deal with extensions at GUI level - especially when using AngularJS?
* what plug-in framework to choose? Osgi? Micro services based on discovery?
