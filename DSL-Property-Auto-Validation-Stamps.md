Validation stamps can be [automatically created](Auto creation of validation stamps) for a branch, from a list of predefined validation stamps, if the "Auto validation stamps" property is enabled on a project.

## Configuring the project

To enable this property on a project:

```groovy
ontrack.project('project') {
   config {
      autoValidationStamp()
   }
}
```

or:

```groovy
ontrack.project('project') {
   config {
      autoValidationStamp(true)
   }
}
```

To get the value of this property:

```groovy
boolean auto = ontrack.project('project').autoValidationStamp
```

## Predefined validation stamps

The list of predefined validation stamps is accessible using:

```groovy
def stamps = ontrack.config.predefinedValidationStamps
```

Each item contains the following properties:

* `id`
* `name`
* `description`

Its image is accessible through the `image` property.

In order to create/update predefined validation stamps, use the following method:

```groovy
PredefinedValidationStamp predefinedValidationStamp(String name, String description = '', boolean getIfExists = false)
```

For example:

```groovy
ontrack.config.predefinedValidationStamp('VS') {
   image new File('my/image.png')
}
```

> You need Administrator rights to be able to update the predefined validation stamps.

## See also

* [Go back to the DSL](DSL)
* [Auto creation of validation stamps](Auto creation of validation stamps)
