# Release 5.5.2

5.5.2 lets a forwarded validation carry the status of the validation it forwards.

## A forwarded validation keeps its status

The `ontrack-validation` notification channel creates a validation run on a build when an event
occurs, and is how a validation of one project is forwarded to a build of another — typically on
the `new_validation_run` event. It used to create that run as `PASSED`, whatever the status of the
original validation, so a promotion or a validation built on forwarded runs stayed healthy even
when the source validation had failed.

The channel now has a `status` field, a template which renders to a validation run status ID.
Setting it to `${STATUS}` forwards the status of the original validation:

```yaml
channel: ontrack-validation
channelConfig:
  project: aggregate
  branch: main
  build: ${build}
  validation: component-unit-tests
  status: ${STATUS}
```

The field is also on the subscription form, as _Status_, and a subscription's configuration shows
it — `PASSED` when it is not set. An invalid status is an error rather than a silent `PASSED`: a
fixed value such as `FAILD` is refused when the subscription is saved, and a template which does
not render to a known status ID makes the notification fail, with the error in its record.

> Without `status`, the forwarded validation is still `PASSED`, as before: existing subscriptions
> are unchanged until you add the field to them.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/notifications/ontrack-validation.html#status-of-the-validation).

## Documentation

* the `ontrack-validation` notification channel gets a page of its own, on forwarding a validation
  and its status to another build, and is listed among the notification channels
