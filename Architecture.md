## UI

### Resources

The UI is realised by REST controllers. They manipulate the _model_ and gets access to it through _services_.

In the end, the controllers return _model_ objects that must be decorated by links in order to achieve Hateoas.

The controllers are not directly responsible for the decoration of the model objects as _resources_ (model + links).
