To start `ontrack`:

```bash
su --command \
  'cd /opt/ontrack; java -jar ontrack.jar --spring.profiles.active=prod --logging.path=log/ > /dev/null &' \
  ontrack
```

To stop `ontrack`:

```
sudo killall --signal TERM java
```