# Release 5.5.4

5.5.4 shows the conditions of an auto promotion where its promotions are displayed, and records the
back validation of auto-versioning whatever the outcome and the push mode.

## The conditions of an auto promotion, where its promotions are shown

A promotion level with an auto promotion used to carry a ⚡ next to its name, with an _Auto
promotion enabled_ tooltip, and nothing more. Knowing why a build was — or was not — promoted meant
opening the promotion level, whose page listed only the validation stamps named explicitly and left
out the ones selected by `include` and `exclude`, then checking each of them on the build.

Hovering the ⚡ now lists the conditions: the validation stamps actually required on the branch —
the ones named explicitly, plus the ones matching `include` and not `exclude` — the required
promotions, the regular expressions when they are set, and whether the promotion is revoked when a
prerequisite is no longer valid. The ⚡ is shown in the promotion levels of a branch and on the page
of a promotion level, which now displays the same list.

Hovering a promotion of a build, in the _Builds_ view of a branch or on the build page, shows the
same conditions under _Auto promotion conditions_, with their state for that build:

* the status of the last run of each required validation, linking to that run, or _Not run_
* each required promotion, linking to its last run on the build, or _Not granted_
* a summary line, for example `2/3 validations passed · 1/1 promotions granted`

A validation counts as passed exactly as it does for the auto promotion itself, so the summary
never contradicts it.

![A SILVER promotion and its auto promotion conditions](5.5.4-auto-promotion-conditions.png)

These are the _current_ conditions and statuses: the auto promotion is not versioned, so they
explain why the build is promoted or not today, not what triggered a promotion in the past. They
are shown for manually granted promotions too.

The GraphQL API exposes them as the `autoPromotionConditions` field of `PromotionLevel` and of
`PromotionRun`.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html#seeing-the-conditions).

## The back validation of auto-versioning, in every case

The `backValidation` parameter of an auto-versioning configuration names a validation stamp to
record on the source build once the process completes. It used to be recorded only at the end of a
pull request: with `pushMode: PUSH`, the source build never got it, and neither did it when the
process stopped before pushing anything — because the target already held the expected version,
for example.

The back validation is now recorded for every outcome, in both the `PR` and `PUSH` modes: `PASSED`
when the change was actually applied, `FAILED` otherwise — missing SCM configuration, timeout, a
change rejected by the version rule, or a target already holding the expected version. The
validation stamp is created on the branch of the source build when it does not exist yet.

> Configurations which already declare a `backValidation` start recording it in these cases after
> the upgrade. With `pushMode: PUSH`, this creates the validation stamp on source branches which
> never had one. Targets which already held the version produce `FAILED` runs, and a promotion
> which depends on that validation stamp is affected accordingly.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#back-validation).
