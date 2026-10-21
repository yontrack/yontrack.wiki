# Release 5.5.9

5.5.9 lets a promotion depend on the promotions of the builds a build is linked to, through a new
type of validation stamp.

## Promotions depending on the promotions of linked builds

The validations and promotions an auto promotion requires all belong to the build's own branch.
Nothing tied a promotion to the state of the builds a build uses: a project auto-versioned on the
`BRONZE` builds of its dependencies, for quick feedback, could not require that these dependencies
had reached `SILVER` before granting its own `SILVER`.

A new type of validation stamp, _Validation on promotion_, is configured with a project, a
promotion level and, optionally, the qualifier of the build links to follow. A build gets a
`PASSED` run for such a stamp as soon as the build it is linked to in this project reaches this
promotion, or as soon as it is linked to a build which already has it. The promotion must be
exactly the configured one: a linked build which is `GOLD` but not `SILVER` does not count.
The run links to the linked build and to its promotion.

Listed among the validations of an auto promotion, these stamps make the promotion wait for the
linked builds. In the CI config, the type's alias is `on-promotion`:

```yaml
branch:
  validations:
    - B-SILVER:
        on-promotion:
          project: B
          promotion: SILVER
    - C-SILVER:
        on-promotion:
          project: C
          qualifier: runtime
          promotion: SILVER
  promotions:
    - SILVER:
        validations:
          - unit-tests
          - B-SILVER
          - C-SILVER
```

When B and C reach `SILVER`, in any order, the build of A using them gets `B-SILVER` and
`C-SILVER`, and is promoted to `SILVER` once `unit-tests` has passed too. A new build of A, keeping
versions of B and C which are already `SILVER`, is validated as soon as its links are created.

When the promotion of a linked build is deleted, and this build has no other run of it, a `FAILED`
run is added to each validation it had granted. With the revocation of the auto promotion enabled,
the promotion of A which relied on it is revoked in turn.

The stamp can also be created from the validation stamp form and the KDSL, and a run can be posted
by hand, without data, to grant the validation for a dependency Yontrack does not track.

> The builds which existed before the stamp was configured, and whose linked builds were already
> promoted, are not validated: only a new promotion of a linked build, or a new link, validates a
> build.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#validation-on-promotion),
> and the example of the
> [auto promotion](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html#depending-on-the-promotions-of-linked-builds).

## Build links post an event

Linking a build to another one used to post no event. A new link now posts a `new_build_link`
event, naming both builds and the qualifier of the link, in its `QUALIFIER` value. A link which
already existed posts nothing. The event can be subscribed to like the others.
