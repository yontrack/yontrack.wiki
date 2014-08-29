Some maintenance operations may need the administrator to connect to the `ontrack` database.

If you're using the default H2 embedded database, you'll have to follow the procedure detailed below. If you're using an external database, follow the instructions given by the database vendor.

## Connecting to the embedded database

* The path to the database is found in the `application.properties` file typically found in `/opt/ontrack`.
* Shutdown `ontrack` first (the running application has a lock on the database file)
* Download the H2 engine from http://www.h2database.com/
* 
* Restart `ontrack`

## See also

* [[Restarting ontrack]]
* [[Using another database]]