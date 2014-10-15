_ontrack_ makes a heavy use of _jobs_ in order to schedule regular activities, like:

* SCM indexation (for SVN for example)
* SCM/build synchronisations
* [Template definition/instance](Branch templating) synchronisation
* etc.

Services and extensions are responsible for providing _ontrack_ with the list of _jobs_ they want to be executed. They do this by implementing the 
`JobProvider` interface that simply returns a collection of `Job` interfaces.

The _job scheduler_ is in charge to collect all _registered jobs_ and to run them.

## Job

The returned implementation must define:

* a _category_ the job belongs to - this allows for a better classification of jobs when seing them in the [[Administration console]].
* an _id_ - this must be unique within the _category_
* a _description_, displayed in the Administration console
* a _disabled_ state - this method is called each time the _job scheduler_ tries to run a job. If the method returns `true`, the job won't be executed.
* an _interval_ in minutes. This specifies the frequency of execution for this job. As for the _disabled_ state, this is a dynamic parameter and will be
 reevaluated by the job scheduler every minute. Note that 0 means that the job won't be executed. This is different than the _disabled_ state which can be
 updated without changing the _interval_ itself.
* a _job task_ that defines the real task to be executed.

Typically, the easiest to create a _job task_ is to create an instance of a `RunnableJobTask` by doing:

```java
@Override
public JobTask createTask() {
    return new RunnableJobTask(info ->
        myMethod(info, ...)
    );
}

protected void myMethod (JobInfoListener jobInfoListener, ...) {
    // Performs actions
    // Logging
    jobInfoListener.post("Something is happening...");
}
```

The `myMethod` will be called ultimately by the _job scheduler_.

Note that all jobs run with _administrator_ privileges. _Job tasks_ can throw [runtime exceptions](Architecture: errors) - they will be caught by the _job scheduler_ and displayed in the [[administration console]].

## Job scheduler

The atomicity of job execution in _ontrack_ is one minute. Every minute, the _job scheduler_, implemented by the `JobServiceImpl` service:

* collects the list of jobs
* evaluates their state (_disabled_ or not)
* ... and their schedule (_interval_ in minutes)

## Forcing the execution of job

## See also

* [[Architecture]]
* [[Administration console]]
