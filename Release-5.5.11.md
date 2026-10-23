# Release 5.5.11

5.5.11 makes the _Highest promotions per branch_ widget more compact and lets it sort its branches,
and lists the links of a build when you hover over its link decoration.

## A more compact widget for the highest promotions, sorted by activity or name

The _Ladder_ format of the _Highest promotions per branch_ widget, added in
[5.5.10](Release-5.5.10), used to spend three lines on each branch — the branch, its latest build,
and its highest promotion with its time — and closed on a legend of its rings and greyed-out
levels. The line naming the highest promotion and the legend are gone, and the rows are tighter: the
ring on the highest level already says which one it is. Hovering over a level now tells when the
latest build was granted it, with the description of the level, or that it was not granted to this
build. Clicking a granted level still opens its promotion run.

![Three branches in the compact Ladder format, sorted by name: main of petclinic at CANARY, main of petclinic-ui at BRONZE without SILVER, release-1.3 of petclinic not promoted yet](5.5.11-highest-promotions-ladder.png)

The branches used to be shown in the order of the configuration, which the form of the widget
reordered by drag and drop. They are now shown according to a new `sort` option, in both formats:
`LAST_ACTIVITY`, the default, puts first the branch whose latest build is the most recent, and
`NAME` sorts them by name, ignoring the case and comparing numbers as numbers — `release-5.10`
after `release-5.9`. The branches with no build come after the others, and the entries with nothing
to show — _Branch not found_, or a pattern matching no branch — come last. A `pattern` still brings
the `count` most recently active branches it matches; the sort only orders them.

A new `showProject` option, `true` by default, shows a branch without the name of its project when
set to `false`, which suits a widget whose branches all come from one project. A row with nothing to
show keeps the project in any case.

```yaml
- key: "home/HighestPromotionsPerBranch"
  layout: {x: 0, y: 0, w: 12, h: 30}
  config:
    format: LADDER
    showProject: false
    sort: NAME
    branches:
      - project: "my-project"
        branch: "main"
      - project: "my-project"
        pattern: "release-.*"
        count: 3
```

> A widget configured in 5.5.10 loses the order of its branches: it is sorted by last activity,
> unless you set its `sort` to `NAME`. With `showProject: false`, two branches of the same name in
> two projects look alike.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/highest-promotions-per-branch.html).

## The links of a build, at a glance

The link decoration of a build — its 🔗 tag — used to show only when the build used other builds,
and its hint gave nothing but their count. It now shows for a build used by others too, and hovering
over it, or focusing it with the keyboard, lists its links: the builds it uses under _Downstream_,
the builds using it under _Upstream_, each with its project, its qualifier when it has one, and the
promotions it reached. Clicking a build opens its page; clicking the tag still opens the links page
of the build.

![The popover of a build's link decoration: one downstream link to common-library 3.2.1, and two upstream links from audit-trail-demo 2.4.0 and petclinic-portal 0.9.1, each with its promotions](5.5.11-build-links-popover.png)

The decoration is shown wherever the build decorations are, and the links are loaded only when its
list is opened. The list holds up to `10` links in each direction, the others being on the links
page of the build. The `ontrack.config.build-links.decoration-max-links` property changes this
number, and must be at least `1`.
