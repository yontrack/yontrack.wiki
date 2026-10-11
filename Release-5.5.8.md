# Release 5.5.8

5.5.8 adds a dashboard widget showing the last builds of a branch the way its page does, and shows
the type of each widget while a dashboard is edited.

## The last builds of a branch on a dashboard

No dashboard widget used to show a branch the way its page does. _Last validations for a branch_
came closest, but it lists validation runs, not builds: following the recent builds of a branch,
with their promotions and validations, meant opening the branch page.

A new _Last builds for a branch_ widget shows them as the builds view of the branch page does: one
row per build with its promotions, and one column per validation stamp. A validation can be run, or
its status changed, from the widget, as on the branch page. The widget shows a fixed number of
builds, with no build filter, change log or loading of more builds.

Its title, _Last builds of_ the branch and its project, links to both. A title of your own replaces
it, and keeps a link to the branch.

Besides the project and the branch, the widget is configured with the number of builds to display,
`10` by default, and with the promotion levels and the validation stamps to display, all of them
when none is given. In [Dashboards as
Code](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/dashboards-as-code.html), its
key is `home/LastBuildsForBranch`:

```yaml
- key: "home/LastBuildsForBranch"
  layout: {x: 0, y: 0, w: 12, h: 30}
  config:
    project: "my-project"
    branch: "main"
    count: 5
    promotions:
      - "GOLD"
    validations:
      - "unit-tests"
      - "integration-tests"
```

![The last builds of main in petclinic, with their promotions and three validation columns](5.5.8-last-builds-for-branch-widget.png)

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/last-builds-for-branch.html).

## The type of each widget in edit mode

The header of a widget shows its title, often a custom one — "My branches" — which does not say
what kind of widget it is. Arranging a dashboard, or reconfiguring one someone else built, meant
opening the form of a widget to find out.

In edit mode, the header of each widget now shows its type — _Branch statuses_, _Last builds for a
branch_ — as a tag before its commands, including while its form is open. Outside edit mode, the
header is unchanged.

![A dashboard in edit mode: the Sample application widget is a Branch statuses one](5.5.8-dashboard-edit-widget-types.png)

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/index.html#creating-and-editing).
