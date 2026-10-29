# Release 5.5.12

5.5.12 makes the auto-versioning post-processing on GitHub wait for its workflow run as long as its
settings say.

## The GitHub post-processing waits as long as its settings say

The _Retries_ and _Retry interval_ settings of _Settings_ > _GitHub Auto Versioning Post
Processing_ used to apply only while Yontrack waited for the post-processing workflow run to start.
Once it had started, Yontrack waited for it to complete 10 times 30 seconds, whatever the settings
said, and an order whose run GitHub reported as completed after these 5 minutes ended in `ERROR`,
even when the run had succeeded.

The wait for the completion of the run now uses the settings too: it lasts at most _Retries_ x
_Retry interval_. With the default settings, this is still 5 minutes; raise either setting if your
post-processing runs, or GitHub during an incident, take longer than this. A run which outlasts the
wait still ends the order in `ERROR`.

> See the
> [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/github.html).
