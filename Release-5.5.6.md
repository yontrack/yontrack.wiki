# Release 5.5.6

5.5.6 changes the status of a validation run in one click, lets a CHML warning through to the auto
promotion, and shows why a build is not promoted.

## Changing the status of a validation run in one click

Moving a validation run from `WARNING` or `FAILED` to `FIXED` used to take two status changes,
since neither status could go to `FIXED` directly: `WARNING` to `INVESTIGATING` or `EXPLAINED`
first, then to `FIXED`. Each change went through the same form, reached from the history dialog of
the branch builds grid or from the page of the validation run, which made it eight to ten clicks
for the whole thing.

A run in `WARNING` or `FAILED` can now be set to `FIXED` directly, through the UI and through the
API, with no change to the GraphQL schema.

![The life-cycle of a validation run](5.5.6-validation-life-cycle.png)

Clicking the status of a validation run, in the builds grid of a branch — including a group of one
run in the grouped mode — or in the _Validations_ table of a build page, now opens a popover:

* one button per status the run can move to, `FIXED` first when it is one of them — one click
  applies it
* _With comment…_, to pick a status and give it a description
* _History…_, which opens the dialog the click used to open

![The popover on a WARNING run, with FIXED first](5.5.6-validation-run-quick-transition.png)

The popover reads the current status of the run when it opens, so it acts on that status even if
someone changed it since the page was loaded. Users who are not allowed to change the status of a
validation run only see _History…_. The errors of a status change are displayed in the popover, and
the page is refreshed after a successful one — which the grouped mode of the builds grid did not do
until now.

> `FIXED` counts as passed: a single change from `WARNING` or `FAILED` to `FIXED` can now make a
> build eligible for a promotion, and trigger an auto promotion straight away.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#validation-life-cycle).

## A CHML warning can let the auto promotion through

A run of a CHML validation stamp — the number of critical, high, medium and low issues reported by
a security scan, for example — is in `WARNING` once its warning threshold is reached, and a
`WARNING` run never counted as passed for an auto promotion. A team accepting high issues on a
promotion, but not critical ones, had to give up either the warning or the auto promotion.

A CHML validation stamp can now opt in to having a run in `WARNING` count as passed, for the auto
promotion only. It is off by default. It is enabled by the _A warning counts as passed for
auto-promotion_ box of the validation stamp, which then shows a _Warning passes auto-promotion_
tag, or in the CI configuration:

```yaml
branch:
  validations:
    - SECURITY.SCAN:
        chml:
          failedLevel: CRITICAL
          failedValue: 1
          warningLevel: HIGH
          warningValue: 1
          warningPassesAutoPromotion: true
```

The GraphQL mutation setting up a CHML validation stamp takes the same optional
`warningPassesAutoPromotion` field.

With the option, a last run in exactly `WARNING` both promotes a build and leaves an auto revoked
promotion standing. A warning later moved to another status, `INVESTIGATING` or `EXPLAINED` for
example, does not count. Everywhere else, the run is still a warning: the validation stamp weather,
the stability chart and the validation issues of a branch are unchanged. In the _Auto promotion
conditions_, such a run counts as passed in the summary line, but its row shows the `WARNING`
status, so that the tolerance stays visible.

![A BRONZE promotion granted over a SECURITY.SCAN warning](5.5.6-chml-warning-auto-promotion.png)

The option is read each time the auto promotion is evaluated. Enabling it does not promote existing
builds by itself: the next validation run or status change on a build does.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html)
> and the
> [CHML validation stamps](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/index.html#chml).

## Why a build is not promoted

5.5.4 showed the _Auto promotion conditions_, with their state for the build, when hovering a
promotion the build had been granted. Hovering a promotion the build did not have, on the build
page, only showed its name and description — not where an answer to "why is this build not
promoted?" was needed.

On the build page, hovering the name of a promotion the build does not have now shows it marked
_Not granted_, with its description and, when the promotion level has an auto promotion, the same
_Auto promotion conditions_ as a granted promotion: the status of each required validation, each
required promotion, and the summary line. A promotion level without auto promotion shows its
description only.

![SILVER, not granted to a build, and its auto promotion conditions](5.5.6-auto-promotion-not-granted.png)

The GraphQL API exposes them as the `autoPromotionConditions(promotionLevelId)` field of `Build`,
for any promotion level of the build's branch, granted or not.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/model/auto-promotion.html#seeing-the-conditions).

## Validation run status filters match the current status

The _Last status_ filter of the _Validation history_ table, on the page of a validation stamp,
used to do nothing: picking _Passed_ or _Not passed_ and clicking _Search_ left the unfiltered runs
on screen. The filter now works, and an error loading the table is displayed instead of being
silently ignored.

Behind it, filtering validation runs on their status used to match a run which had _ever_ been in
that status, not the one it is in: a run which passed and was later marked `DEFECTIVE` was listed as
passed, and a run with several matching statuses was listed several times, leaving the pages of
the list short. The filters now match the current status of each run only. Two results change
accordingly:

* the `validationIssues(passed: false)` field of a branch no longer returns the runs which failed
  with an issue and are now passed, `FIXED` for example: the open issues are the ones of the runs
  which are currently not passed
* the standard build filter, with a `sinceValidationStamp` and a `PASSED`
  `sinceValidationStampStatus`, no longer stops at a build whose passed run was later marked
  `DEFECTIVE`
