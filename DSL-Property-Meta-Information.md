Arbitrary [meta information properties](Meta information property) can be associated with any [entity](Model).

To set a list of meta information properties:

```groovy
entity.config {
   metaInfo A: '1', B: '2'
}
```

> Note that this method does not allow to set links and will erase any previous meta information.

The following method is the preferred one:

```groovy
ontrack.build('project', 'branch', '1').config {
   metaInfo 'name1', 'value1'
   metaInfo 'name2', 'value2', 'http://link2'
   metaInfo 'name3', 'value3', 'http://link3', 'Category'
}
```

This allows to keep any previous meta information property and to specify links if needed.

To get the meta information, for example on the previous build:

```groovy
assert ontrack.build('project', 'branch', '1').config.metaInfo == [
                [
                        name : 'name1',
                        value: 'value1',
                        link : null,
                        category: null,
                ],
                [
                        name : 'name2',
                        value: 'value2',
                        link : 'http://link2',
                        category: null,
                ],
                [
                        name : 'name3',
                        value: 'value3',
                        link : 'http://link3',
                        category: 'Category',
                ],
        ]
```

## See also

* [Meta information property](Meta information property)
* [Go back to the DSL](DSL)
