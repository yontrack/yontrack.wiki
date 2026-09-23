# Release 5.5.1

5.5.1 says when a build can be sent to an environment but cannot be deployed there yet.

## The deploy dialog says when a build cannot be deployed yet

A slot's admission rules used to accept a deployment for any build they found _eligible_, which is
not the same as _deployable_. With a `promotion: BRONZE` rule, a build is eligible as soon as its
branch has the `BRONZE` level, but deployable only once the build itself is promoted. The deploy
dialog opened from a build offered the slot all the same, the deployment was created as a
candidate, and it then waited for a promotion that nothing mentioned — so it looked like a
deployment that was just slow.

Starting such a deployment is still allowed: the candidate runs once the rules accept the build,
and a manual approval can only be given on a deployment which already exists. The deploy dialog
opened from a build, and the deploy sheet of the mobile UI, now say so beside the slot — _Not
deployable yet: Build not promoted_ — and still offer the action. A slot with a `manual` rule gets
no warning for it, only the note _Needs approval once started_.

![The deploy dialog of an unpromoted build, warning on each slot why it is not deployable yet](5.5.1-deploy-not-deployable-yet.png)

![The same warnings on the deploy sheet of the mobile UI](5.5.1-mobile-deploy-not-deployable-yet.png)

The builds a slot lists as deployable — on its _Eligible builds_ tab, and in the deploy dialog
opened from the slot — are also corrected:

* the `promotion` rule used to count a build promoted to _any_ level of its branch; it now wants the
  level the rule names
* the `environment` rule used to count a build with any finished deployment in the previous slot;
  it now wants the one currently deployed there
* the `branchPattern` rule with `lastBranchOnly` used to ignore its `excludes` when checking a
  deployment; it now applies them

In GraphQL, `Slot.eligibleBuilds` and `Slot.eligibleBuild` return the deployable builds by
default. `eligibleSlotsForBuild` gains `deployable`, `nonDeployableRules` — each with its rule and
reason — and `pipelineOnlyRules`, for the rules only a deployment can decide.

> `Slot.eligibleBuilds` and `Slot.eligibleBuild` used to return every eligible build when called
> without `deployable`. A script relying on that default must now pass `deployable: false`.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/environments/environments.html#eligible-and-deployable-builds).
