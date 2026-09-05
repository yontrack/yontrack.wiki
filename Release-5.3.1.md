# Release 5.3.1

5.3.1 shortens the commit messages rendered in every change log, and completes the _Pipeline_ view
introduced in 5.3.0 with the actions and the context it was missing.

## Change logs show only the subject of a commit message

Every place where Yontrack rendered a change log rendered the **whole** commit message. Commit
messages, and the ones written by coding agents in particular, routinely run to dozens of lines, so
a single commit could swamp a notification, a deployment change log or the change log table.

Only the first line of the message — its subject — is now rendered, truncated at 100 characters,
the ellipsis included. This applies to the change log page, to the change logs rendered through
templating and through the API, to the semantic change log, and to the description of a commit in
the search results.

Nothing is lost. The message is stored as it is, the search still indexes it in full — so looking
for a phrase written in the body of a commit still finds it — and the commit page still displays
it whole, one click away from the change log.

The length can be changed for the change logs rendered through templating or the API, with the new
`commitsMaxLength` option, common to the classic and the semantic configurations:

```
${promotionRun.changelog?commitsOption=ALWAYS&commitsMaxLength=250}
```

Setting `commitsMaxLength` to `0` disables the truncation, and the subject is then rendered however
long it is; it does not bring the body of the message back. The lengths used on the change log page
and in the search results are not configurable.

> If you have change logs feeding a release note or a deployment record where the full commit
> message mattered, `commitsMaxLength=0` restores the full subject — but the body of the message
> is no longer rendered anywhere but on the commit page.

The `annotatedMessage` field of `SCMDecoratedCommit` takes a `maxLength` argument, defaulting to the
same 100 characters, so an existing query gets the short form with no change; `maxLength: 0` asks
for the whole message, body included.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/changelogs/changelogs.html#commit-messages).

## The pipeline view

The _Pipeline_ view, added in 5.3.0, showed less of a build than the branch page it sits beside, and
offered no way out of itself. Three additions close that gap.

* The timeline card showed nothing of where a build is deployed. It now carries the build's
  decorations, its environments among them, clipped at four with a count of the rest
* The inspector never said which build it described, and the view offered no way to reach a build's
  own page. A header now names the selected build, its version linking to the build page and
  copyable in one click
* The inspector's promotions panel could not delete a run, nor promote a build again to a level it
  had already reached. Each run now carries a re-promotion and a deletion, where you are allowed to
  use them, and its timestamp links to the run. The panel's button is now _Promote…_, naming no
  level: the dialog's level field has always been editable, so a label naming the next level
  described a restriction which never existed

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/branch-views/index.html).

## Chart widget titles are links

The title of a chart widget named the promotion level or the validation stamp it charted, and the
branch and project it belonged to, but none of it was clickable: reaching a promotion level from a
dashboard meant navigating there by hand.

All four are now links to their own pages, in the same tab. This covers the lead time, stability,
frequency and time-to-recovery promotion widgets, the two validation widgets, and the two promotion
levels of the end-to-end lead time widget. The wording of the titles is unchanged.

## Documentation

* the `Environment` column of the generated configuration properties reference lost the word
  boundaries of any multi-word property, publishing
  `ONTRACK_CONFIG_EXTENSION_WORKFLOWS_ASYNCCHECKINTERVAL` where the readable form is
  `ONTRACK_CONFIG_EXTENSION_WORKFLOWS_ASYNC_CHECK_INTERVAL`. 40 of the 120 documented rows were
  affected. The published variable now matches the property name shown beside it. Both forms are
  accepted by Spring, so an instance configured from the old names keeps working and there is
  nothing to change
* the change logs page now has a _Commit messages_ section, covering what is rendered, what is
  kept, and what `commitsMaxLength` does
