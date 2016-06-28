The root entity in Ontrack is the [_project_](Managing the projects).

![Model](Model.png)

Several [_branches_](Managing the branches) can be attached to a _project_. [_Builds_](Managing the builds) can be created within a branch and [linked](Build links) to other builds.

_Promotion levels_ and _validation stamps_ are attached to a _branch_:

* a _promotion level_ is used to define the _promotion_ a given _build_ has reached. A _promotion run_ defines this association.
* a _validation stamp_ is used to qualify some tests or other validations on a _build_. A [_validation run_](Managing the validation runs) defines this association. There can be several runs per build and per validation stamp. A run itself has a sequence of statuses attached to it: passed, failed, investigated, etc.

_Branches_, _promotion levels_ and _validation stamps_ define the _static structure_ of a _project_.

Go back to [home page](Usage).
