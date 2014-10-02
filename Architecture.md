## Modules

![Modules and dependencies](https://raw.githubusercontent.com/nemerosa/ontrack/master/doc/modules.png)

## UI

### Resources

The UI is realised by REST controllers. They manipulate the _model_ and gets access to it through _services_.

In the end, the controllers return _model_ objects that must be decorated by links in order to achieve Hateoas.

The controllers are not directly responsible for the decoration of the model objects as _resources_ (model + links). This is instead the responsibility of the _resource decorators_.

The _model_ objects are not returned as such, often their content needs to be filtered out. For example, when getting a list of branches for a project, we do not want each project to bring along its own copy of the project object. This is achieved using the _model filtering_ technics.

### Resource decorators

TODO

## Model

### Model filtering

TODO

## See also

* [[Architecture: build filters]]