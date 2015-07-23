### Environment set-up

Following tools must be installed before you can start coding with Ontrack:

* [NodeJS](https://nodejs.org/) (v0.10 or better) to get NPM
* Bower: `npm -g install bower`
* Grunt: `npm -g install grunt-cli`
* JDK8u25 or better

### Launching the application

In order to launch the application:

1. In `ontrack-web`, run `grunt watch`
1. In `ontrack-ui`, run the `Application` main class with `--spring.profiles.active=dev` as argument.

The application is then available at http://localhost:8080

When you need to restart the application, just restart the Java part - you can let the `grunt watch` run as long as you do not add any new Javascript file. When you add a new JS file (or delete one),
the `watch` task should be restarted.

Please note that Intellij IDEA allows a good integration with Grunt.

### Running the tests

See [[Testing]].

### See also

* [[Contribute]]
* [[Testing]]
* [[Delivery]]
* [[Technology]]
* [[Architecture]]
* [[Development glossary]]
