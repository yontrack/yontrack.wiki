An arbitrary message, together with a message type, can be associated with any [entity](Model).

To set the message on any entity:

```groovy
entity.message(String text, String type = 'INFO')
```

Following types of messages are supported:

* `INFO`
* `WARNING`
* `ERROR`

For example, on a build:

```groovy
ontrack.build('project', 'branch', '1').config {
   message 'My message', 'WARNING'
}
```

To get a message:

```groovy
def msg = ontrack.build('project', 'branch', '1').config.message
assert msg.type == 'WARNING'
assert msg.text == 'My message'
```

[Go back to the DSL](DSL)
