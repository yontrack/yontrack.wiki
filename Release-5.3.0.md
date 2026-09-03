# Release 5.3.0

The 5.3 line adds a dark theme to the web UI, a second way to read a branch built around its
promotion pipeline, and a safety net for auto-versioning against version downgrades.

* the web UI has a user-selectable **dark / light** theme
* a branch can now be read through its **promotion pipeline**, alongside the existing builds table
* the promotion run page is now built around the **workflows** a promotion triggers
* auto-versioning can be guarded with an opt-in **version rule** against downgrades

## Dark and light mode

The web UI used to render in light only. A user-selectable theme is now available from the _user
menu_: _light_, _dark_ or _system_, the last one following your operating system and reacting live
when it changes. Switching takes effect immediately, with no page reload, and the choice follows you
across browsers — it is saved to your account, with a local copy so the right theme applies from the
first paint.

Dark mode covers the whole application, including the sign-in page, the workflow and build-links
graphs, the charts, and the JSON/YAML viewers.

![Dark mode switch](5.3.0-dark-mode.png)

![Dark mode page](5.3.0-dark-mode-page.png)

## A branch can now be read through its promotion pipeline (experimental)

The branch page used to show one thing in its content region: the builds table. A _View_ menu in the
branch command bar now lets you switch to a second reading of the branch — _Pipeline_ — built around
what is release-ready right now rather than around the full history of builds.

The _Pipeline_ view opens with three branch facts (total builds, latest version, latest build), then
a horizontally scrolling row of promotion stages — every configured level is shown, dimmed when the
branch has not reached it yet, so the shape of the pipeline is visible even before it is filled in.
Below it, a build timeline lets you select a build, and an inspector shows its promotions and
validations without leaving the page. `?build=` and `?view=` are both part of the URL, so a selection
or a view choice can be linked directly.

Your choice of view is remembered per user, and _Builds_, the historical table, stays the default.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/concepts/branch-views/index.html).

![Selection of the view](5.3.0-branch-pipeline-view-selector.png)

![Branch pipeline view](5.3.0-branch-pipeline-view.png)

## The promotion run page is now built around its workflows

The promotion run page used to be three stacked tables — a summary, the auto-versioning trail, and the
notification list — and read like a debugging tool. The workflow a promotion triggered, what people
actually come to the page for, was reachable only by scrolling to the notification table and
looking for the workflow button.

The _Workflows_ section is now the primary content of the page: one card per workflow run, most
recent first, showing its name, status, duration, and a strip of its nodes — one column per depth in
the graph, so nodes that can run concurrently share a column. A failed workflow shows the error
output of its first failed node directly on the card. The section auto-refreshes, so a running
workflow updates in place.

The link to the complete workflow remains available.

The auto-versioning trail and the notifications list are still on the page, collapsed by default
behind their own counts.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/workflows/workflows.html#workflows-of-a-promotion).

![Promotion run page](5.3.0-promotion-run-workflows.png)

## Auto-versioning can reject a downgrade

Re-launching an old build can trigger an auto-versioning order carrying an older version than the one
already in the target file. Auto-versioning used to only check that the version was _different_, so
the downgrade went through and rolled the target file backwards.

A branch's auto-versioning configuration can now name an opt-in `versionRule`, checked against the
version already present in the target file:

```yaml
configurations:
  - # ...
    versionRule: semver
```

The only built-in rule, `semver`, rejects a change whose new version has a lower precedence than the
current one, following [semantic versioning](https://semver.org). A version it cannot parse is
rejected by default — `onUnparseable: ACCEPT` restores the previous behaviour for branches using
versions which are not semantic, such as SHA-based ones. A rejection aborts the whole request: nothing
is written, for any of the paths being updated, and a new `auto-versioning-rejected` event is fired.

The same `versionRule` / `versionRuleConfig` pair can now be declared on an `auto-versioning` workflow
node, guarding auto-versioning triggered from a workflow the same way. Either way, an unknown rule ID
or an unparseable configuration is now rejected when the branch configuration or the workflow is
saved, rather than surfacing at the next run.

> A notification subscribed with `scope: ALL` before this release does not pick up the new `REJECTED`
> scope automatically: save the auto-versioning configuration again to include it.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#version-rules).

## The dashboard widget move handle no longer shows outside edit mode

A dashboard widget's move handle used to be displayed even when the dashboard was not in edition
mode. It is now shown only while you are actually rearranging the dashboard.

## The running application reports its full version

The user menu, and the `info.version` GraphQL query, used to show only the base version — `5.3.0` —
even when the actual running build was a more specific one, and always reported `n/a` for the branch,
build and commit it came from. All four now reflect the build that is actually running.

## Documentation

Branch content views — _Builds_ and _Pipeline_ — now have a documentation page, covering what a
content view is, how to switch between them, and what each one shows.
