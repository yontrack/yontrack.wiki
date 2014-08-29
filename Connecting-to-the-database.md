Some maintenance operations may need the administrator to connect to the `ontrack` database.

If you're using the default H2 embedded database, you'll have to follow the procedure detailed below. If you're using an external database, follow the instructions given by the database vendor.

## Connecting to the embedded database

* Shutdown `ontrack` first (the running application has a lock on the database file)
* Download the H2 engine from http://www.h2database.com/ in your home directory:
  * `wget http://www.h2database.com/h2-2014-08-06.zip`
  * `unzip h2-2014-08-06.zip`
  * this installs the engine in a `h2` directory in your home directory
* Open a shell by running the following command:

```
java -cp h2*.jar org.h2.tools.Shell -url "jdbc:h2:/opt/ontrack/database/data;MODE=MYSQL" -user ontrack -password ontrack
```

  * The exact URL and credentials are found in the `application.properties` file typically found in `/opt/ontrack`.
  * This opens a shell where you enter some commands
  * Exit the shell by entering `exit`
* Restart `ontrack`

## See also

* [[Restarting ontrack]]
* [[Using another database]]