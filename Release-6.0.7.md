# Release 6.0.7

6.0.7 steadies the branch page while it loads, and aborts the scheduled auto-versioning orders
whose target was disabled after they were created.

## The branch page no longer flickers while it loads

While the branch page loaded, the columns of validation runs in the builds matrix jumped sideways,
frame after frame, before they settled; on a branch whose build and medal columns were wider than
the toolbar, the matrix also moved right each time a medal appeared. The popovers of the promotion
medals, and of the not-granted medals with their auto promotion conditions, opened small, then grew
and jumped upwards as their content arrived. The more builds, medals and validation stamps on the
branch, the worse it was.

The matrix now keeps its layout from the first row onwards: the medal and validation stamp icons
hold their place while their images load, and each image is fetched once for the whole page rather
than once per build. A medal popover now opens once its content has loaded, at its final size and
position, and opens at once the next time.

## Scheduled auto-versioning orders skip disabled targets

An auto-versioning order is never created for a disabled branch or project, but an order already
waiting for its `cronSchedule` when its target was disabled still ran when the schedule came,
ended in `ERROR` and raised an auto-versioning error event.

Such an order is now aborted when it is picked up: its audit entry ends in the
`PROCESSING_ABORTED` state, saying whether the branch or the project is disabled, and nothing is
done on the target repository.

> See the [documentation](https://docs.yontrack.com/yontrack/ref/latest/content/integrations/auto-versioning/auto-versioning.html#scheduling).
