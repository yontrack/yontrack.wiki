# Release 6.0.4

6.0.4 changes nothing in Yontrack itself. It brings the documentation of the Kubernetes
post-processing of auto-versioning, introduced in 6.0.3, up to date with the Helm chart 6.1.0.

## Documentation

* The Kubernetes post-processing documentation used to say that the Helm chart did not grant the
  permissions the Jobs need. From chart 6.1.0, `autoVersioning.kubernetes.enabled: true` renders
  the `Role` and its `RoleBinding` in the namespace of the Jobs, and
  `autoVersioning.kubernetes.rbac.create: false` leaves them to you. The chart can also render a
  `NetworkPolicy` for the Jobs with `autoVersioning.kubernetes.networkPolicy.enabled: true`: no
  ingress, and egress to the DNS and to the TCP ports 443 and 22 only. See
  [RBAC](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/kubernetes.html#rbac).
* The environment variable for `job.max-timeout` was given as
  `ONTRACK_EXTENSION_KUBERNETES_JOB_MAX_TIMEOUT`. Following the Spring Boot rule, which removes the
  dashes, it is `ONTRACK_EXTENSION_KUBERNETES_JOB_MAXTIMEOUT`.
