Upgrading `ontrack` is normally seamless since it upgrades automatically its database automatically, but it is all the same safer to backup data before.

For the embedded database (the default), just copy the file at `/opt/ontrack/database/data.mv.db` and put it somewhere safe.

For [another database](Using another database), consult its documentation.

Files and directories in `/opt/ontrack/work/files`:

* the `security` folder, if present, must be saved, since it contains the keys that allow for encryption of confidential dara
* the `git` folder, if present, can be discarded - its content would be restored all the same

## See also

* [[Upgrading ontrack]]