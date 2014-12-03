The way to update `ontrack` in an existing installation may differ from the way it was initially [installed](Installation). The procedure below describes what to do [manually](Manual installation).

## Manual upgrade

* Download the `ontrack-ui.jar` you want to upgrade to from the [release page](https://github.com/nemerosa/ontrack/releases)
* [Stop `ontrack`](Restarting ontrack)
* Perform a [[backup]]
* Delete the `/opt/ontrack/work/files/git` if present
* Replace the JAR at `/opt/ontrack/ontrack.jar`
* [Restart `ontrack`](Restarting ontrack)

Note that database updates are done automatically at startup.

## See also

* [[Restarting ontrack]]
* [[Installation]]
* [[Backup]]