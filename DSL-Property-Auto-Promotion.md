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

The validation stamps used to define an auto promotion can also be defined using regular expressions:


```groovy
ontrack.promotionLevel('project', 'branch', 'promotionLevel').config {
   autoPromotion [], 'VS.*'
}
```

In this sample, all validation stamps whose name starts with `VS` will participate in the promotion.

You can also exclude validation stamps using their name:



```groovy
ontrack.promotionLevel('project', 'branch', 'promotionLevel').config {
   autoPromotion [], 'VS.*', 'VS/.1'
}
```

In this sample, all validation stamps whose name starts with `VS` will participate in the promotion, but for the `VS.1` one.

## See also

* [Go back to the DSL](DSL)
* [Model](Model)
* [Auto promotion](Auto promotion)
