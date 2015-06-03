Builds can be [auto promoted](Auto promotion) to a [promotion level](Model) when this latter is configured to do so.

A promotion level is configured for auto promotion using:

```groovy
ontrack.promotionLevel('project', 'branch', 'promotionLevel').config {
   autoPromotion 'VS1', 'VS2'
}
```

where `VS1`, `VS2` are the [validation stamps](Model) which must be `PASSED` in order to promote a build automatically.

To get the list of validation stamps for the auto promotion of a promotion level:

```groovy
def validationStamps = ontrack.promotionLevel('project', 'branch', 'promotionLevel')
   .config
   .autoPromotion
   .validationStamps
```

## See also

* [Go back to the DSL](DSL)
* [Model](Model)
* [Auto promotion](Auto promotion)
