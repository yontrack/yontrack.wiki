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

The same Postgres data can be directly reused in Yontrack V5; it’ll be migrated automatically to the new schema on
Yontrack startup.

> Any file on the Yontrack & Elasticsearch volumes can be discarded: they can be recreated.
