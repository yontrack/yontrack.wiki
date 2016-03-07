Extensions can also contribute to pages.

## Extension menus

Extension pages must be accessible from a location:

* the global user menu
* an [entity](Model) page

### From the global user menu

**TODO**

### From an entity page

In order for an extension to contribute to the menu of an entity page, you have to implement the `ProjectEntityActionExtension` interface and extend the `AbstractExtension`.

```java
@Component
public class MyProjectActionExtension extends AbstractExtension implements ProjectEntityActionExtension {
}
```

The `@Component` notation registers the extension in Ontrack.

An action extension, or any [extension](Extensions) is always associated with an extension feature and this one is typically injected. Other services can be injected at the same time. For example, our sample extension needs to get a property on an entity so we inject the `PropertyService`:

```java
private final PropertyService propertyService;
@Autowired
public MyProjectActionExtension(MyExtensionFeature extensionFeature, PropertyService propertyService) {
   super(extensionFeature);
   this.propertyService = propertyService;
}
```

The `getAction` method returns an optional `Action` for the entity. In our sample, we want to associate an action with entity if it is a project and if it has the `MyProperty` property being set:

```java
@Override
public Optional<Action> getAction(ProjectEntity entity) {
   if (entity instanceof Project) {
       return propertyService.getProperty(entity, MyPropertyType.class).option()
               .map(p ->
                       Action.of(
                               "my-action",
                               "My action",
                               String.format("my-action/%d", entity.id())
                       )
               );
   } else {
       return Optional.empty();
   }
}
```

The returned `Action` object has the following properties:

* an `id`, uniquely identifying the target page in the extension
* a `name`, which will be used as display name for the menu entry
* a URI fragment, which will be used for getting to the extension end point (see later). Note that this URI fragment will be prepended by the extension path. So in our example, the final path for the `SAMPLE` project with id `12` would be: `extension/myextension/my-action/12`.

## Extension global settings

**TODO**
