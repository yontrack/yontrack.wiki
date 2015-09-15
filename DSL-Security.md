The DSL allows to manage the [accounts](Security) and the [account groups](Security).

## Management of accounts

To add or update a _built-in_ account:

```groovy
ontrack.admin.account(
   "dcoraboeuf",              // Name
   "Damien Coraboeuf",        // Display name
   "dcoraboeuf@nemerosa.net", // Email
   "my-secret-password",      // Password
   [                          // List of groups (optional)
      "Group1",
      "Group2"
   ]
)
```

To get the list of accounts:

```groovy
def accounts = ontrack.admin.accounts
def account = accounts.find { it.name == 'dcoraboeuf' }
assert account != null
assert account.fullName == "Damien Coraboeuf"
assert account.email == "dcoraboeuf@nemerosa.net"
assert account.authenticationSource.allowingPasswordChange
assert account.authenticationSource.id == "password"
assert account.authenticationSource.name == "Built-in"
assert account.role == "USER"
assert account.accountGroups.length == 2
```

> Note that LDAP accounts cannot be created directly. See the [documentation](Security) for more details.

## Account permissions

To give a role to an account:

```groovy
ontrack.admin.setAccountGlobalPermission(
   'dcoraboeuf', "ADMINISTRATOR
)
ontrack.project('PROJECT')
ontrack.admin.setAccountProjectPermission(
   'PROJECT', 'dcoraboeuf', "OWNER
)
```

To get the list of permissions for an account:

```groovy
def permissions = ontrack.admin.getAccountProjectPermissions('PROJECT', 'dcoraboeuf')
assert permissions != null
assert permissions.size() == 1
assert permissions[0].id == 'OWNER'
assert permissions[0].name == 'Project owner'
```

## Management of account groups

To add or update an account group:

```groovy
ontrack.admin.accountGroup('Administrators', "Group of administrators")
```

To get the list of groups:

```groovy
def groups = ontrack.admin.groups
def group = groups.find { it.name == 'Administrators' }
assert group.name == 'Administrators'
assert group.description == "Group of administrators"
```

## Account group permissions

To give a role to an account group:

```groovy
ontrack.admin.setAccountGroupGlobalPermission(
   'Administrators', "ADMINISTRATOR
)
ontrack.project('PROJECT')
ontrack.admin.setAccountGroupProjectPermission(
   'PROJECT', 'Administrators', "OWNER
)
```

To get the list of permissions for an account group:

```groovy
def permissions = ontrack.admin.getAccountGroupProjectPermissions('PROJECT', 'Administrators')
assert permissions != null
assert permissions.size() == 1
assert permissions[0].id == 'OWNER'
assert permissions[0].name == 'Project owner'
```

## See also

* [DSL](DSL)
* [Security](Security)
* [DSL LDAP Mapping](DSL LDAP Mapping)
