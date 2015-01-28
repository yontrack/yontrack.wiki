#### Label / release

A label or release can be attached to a build using:

`def label(String name)`

For example:

```groovy
ontrack.build('project', 'branch', 'build').properties {
   label 'RC1'
}
```

To get the label associated with a build:

```groovy
def name = ontrack.build('project', 'branch', 'build').properties.label
assert name == 'RC1'
```

[Go back to the DSL](DSL)
