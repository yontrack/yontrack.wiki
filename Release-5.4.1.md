# Release 5.4.1

5.4.1 fixes the version Yontrack displays.

## The version displayed is the released version

A released instance used to display the version of the release candidate it was built from: 5.4.0
read `Version: 5.4.0-rc-142` in the user menu and `Yontrack 5.4.0-rc-142` on the mobile account
screen. The version of the release, `5.4.1`, is now displayed instead. The candidate version stays
available as `info.version.full` in GraphQL.

> The fix applies from 5.4.1 onwards. An instance still running 5.4.0 or earlier keeps displaying
> its release candidate version.
