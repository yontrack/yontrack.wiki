Promotion levels can be [automatically created](Auto creation of promotion levels) for a branch, from a list of predefined promotion levels, if the "Auto promotion levels" property is enabled on a project.

## Configuring the project

To enable this property on a project:

```groovy
ontrack.project('project') {
   config {
      autoPromotionLevel()
   }
}
```

or:

```groovy
ontrack.project('project') {
   config {
      autoPromotionLevel(true)
   }
}
```

To get the value of this property:

```groovy
boolean auto = ontrack.project('project').autoPromotionLevel
```

## Predefined promotion levels

The list of predefined promotion levels is accessible using:

```groovy
def stamps = ontrack.config.predefinedPromotionLevels
```

Each item contains the following properties:

* `id`
* `name`
* `description`

Its image is accessible through the `image` property.

In order to create/update predefined promotion levels, use the following method:

```groovy
PredefinedPromotionLevel predefinedPromotionLevel(String name, String description = '', boolean getIfExists = false)
```

For example:

```groovy
ontrack.config.predefinedPromotionLevel('VS') {
   image new File('my/image.png')
}
```

> You need Administrator rights to be able to update the predefined promotion levels.

## See also

* [Go back to the DSL](DSL)
* [Auto creation of promotion levels](Auto creation of promotion levels)
