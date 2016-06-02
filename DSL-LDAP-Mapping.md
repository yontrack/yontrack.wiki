The [LDAP mappings](LDAP setup) can be generated using the DSL.

To add or update a LDAP mapping:

```groovy
ontrack.admin.ldapMapping 'ldapGroupName', 'groupName'
```

To get the list of LDAP mappings:

```groovy
LDAPMapping mapping = ontrack.admin.ldapMappings[0]
assert mapping.name == 'ldapGroupName'
assert mapping.groupName == 'groupName'
```

## See also

* [DSL](DSL)
* [LDAP Setup](LDAP setup)
