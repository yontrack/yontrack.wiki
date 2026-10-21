# Release 5.5.10

5.5.10 adds a dashboard widget showing, for a list of branches, the highest promotion their latest
build reached.

## The highest promotion of each branch on a dashboard

Following where a set of branches stood — `main` and the release branches of a project — used to
mean reading the _Branch statuses_ widget, one column per promotion level, where the build behind
each level could differ from one column to the next. No widget said, in one place, which build was
the latest of a branch and how far it had been promoted.

A new _Highest promotions per branch_ widget shows, for each branch of a list, its latest build and
the highest promotion this build reached. The latest build is the newest one of the branch,
promoted or not: when it has no promotion, the row says _Not promoted yet_, even if an older build
of the branch is promoted. The highest promotion is the one whose level comes last in the order of
the branch's promotion levels. Promotions are not cumulative: a build which is `GOLD` without being
`SILVER` shows `GOLD`.

The widget has two formats:

* _Table_ — one line per branch: the branch, its latest build, and its highest promotion with its
  time
* _Ladder_ — one line per branch, which also shows all the promotion levels of the branch, lowest
  first: the levels granted to the latest build in full, the others greyed out, and the highest one
  ringed. It shows what the latest build is still missing

![Three branches in the Table format: main at CANARY, release-1.3 not promoted yet, and the main branch of petclinic-ui at BRONZE](5.5.10-highest-promotions-table.png)

![The same branches in the Ladder format, with the levels each latest build was not granted greyed out and its highest one ringed](5.5.10-highest-promotions-ladder.png)

The configured format is the one shown by default. A viewer can switch it in the header of the
widget: the choice is kept in their browser only, needs no right to edit the dashboard, and does not
change its configuration.

A branch is listed by its exact name, or brought by a regular expression on the branch names of a
project, with the number of branches it brings, `5` by default. A pattern brings the enabled
branches only, the most recently active first. The rows follow the order of the entries, and a
branch reached twice shows once, at its first position. A row with nothing to show says so rather
than disappearing: _Branch not found_, _No build yet_, or the pattern which matches no branch.

In [Dashboards as
Code](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/dashboards-as-code.html), its
key is `home/HighestPromotionsPerBranch`:

```yaml
- key: "home/HighestPromotionsPerBranch"
  layout: {x: 0, y: 0, w: 12, h: 30}
  config:
    format: LADDER
    branches:
      - project: "my-project"
        branch: "main"
      - project: "my-project"
        pattern: "release-.*"
        count: 3
```

The _Branch statuses_ widget is unchanged.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/dashboards/widgets/highest-promotions-per-branch.html).
