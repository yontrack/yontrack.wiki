V5 migration from V4
====================

# Migration of authentication

## Ontrack built-in users to Keycloak

TBD

## LDAP to Keycloak LDAP delegation

TBD

## OIDC

TBD

If you were using the groups settings in your OIDC provider definition, you now need to define it using the
`ONTRACK_CONFIG_SECURITY_AUTHORIZATION_JWT_CLAIMS_GROUPS` environment variables

## Several authentication providers

If your Yontrack instance was using several authentication providers (for example, an LDAP and an OIDC one), you’ll need
to configure Keycloak to federate your providers and connect Yontrack to Keycloak (which is the default).

> Please contact the support if you need assistance on this topic.

## Migration of users and groups

TBD

## Migration of group mappings

TBD

# Migration of data

> Any file on the Yontrack & Elasticsearch volumes can be discarded: they can be recreated.

## Migration of Postgres data

> If your database is not managed by the chart, which is recommended,
> you may keep your current version of Postgres or upgrade to at least 17.

If you are using the Postgres database in a container managed by the chart,
the version of Postgres has changed from 15 to 17 and the database data storage
must be migrated.

Follow these steps _before the migration to Yontrack 5.

### Backup

Make absolutely sure to take a backup of your database before starting the migration.

You can use the `pg_dump` command to do that.

> You'll need a PG dump as a SQL file.

### Scrap everything

Undeploy Yontrack completely, including the PVC used by the database.

### Deploy Yontrack 5

Deploy Yontrack 5. It'll create a new database (empty).

### Restore the backup

> If using ArgoCD for your deployments, create a "deny" sync window on your application to prevent any sync during the migration.

* Scale down the Ontrack instance:

```bash
kubectl scale sts/$INSTANCE-yontrack-chart --replicas 0
```

* Scale down the Postgres instance of Yontrack:

```bash
kubectl scale sts/$INSTANCE-postgresql --replicas 0
```

* Delete the Postgres PVC:

```bash
kubectl delete pvc/data-$INSTANCE-postgresql-0
```

* Scale up the Postgres instance to force the recreation of the PVC:

```bash
kubectl scale sts/$INSTANCE-postgresql --replicas 1
```

* Restore the Postgres database:

```bash
cat dump.sql | kubectl exec -i pod/$INSTANCE-postgresql-0 \
  -c postgresql -- \
  env PGPASSWORD=ontrack \
  psql \
  --username ontrack \
  --no-password \
  --dbname ontrack
```

```bash
kubectl exec -it pod/$INSTANCE-postgresql-0 -c postgresql -- \
  env PGPASSWORD=ontrack \
  psql \
  --username ontrack \
  --no-password \
  --dbname ontrack
```

and to check the number of tables (for example):

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE';
```

* Restore the Ontrack service:

```bash
kubectl scale sts/$INSTANCE-yontrack-chart --replicas 1
```

### Post migration

> If using ArgoCD for your deployments, remove the "deny" sync window 
> that you had created before the migration.

# Migration of Elasticsearch

Elasticsearch has been upgraded from 7.17.3 to 9.2.0.

If you're using an external Elasticsearch cluster, you'll need to upgrade it to at least version 9.

If you're using the Yontrack Helm chart and deploy Elasticsearch as a service, no action is required. The following things will be done automatically:

1. the old Elasticsearch PVC will be unbound (we may need to delete it manually, depending on your setup)
2. a new Elasticsearch PVC will be created for the updated Elasticsearch version
3. the Yontrack `Pod` has now an init container that will wait for Elasticsearch to be ready before starting the application
4. the Elasticsearch new indices will be created and populated on startup (only once)
