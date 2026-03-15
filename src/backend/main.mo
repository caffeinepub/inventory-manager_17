import Array "mo:core/Array";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module Item {
    public func compareByCreatedAt(item1 : Item, item2 : Item) : Order.Order {
      Int.compare(item1.createdAt, item2.createdAt);
    };
  };

  module StockMovement {
    public func compareByTimestamp(movement1 : StockMovement, movement2 : StockMovement) : Order.Order {
      Int.compare(movement1.timestamp, movement2.timestamp);
    };
  };

  // State
  let categories = Map.empty<Nat, Category>();
  let items = Map.empty<Nat, Item>();
  let stockMovements = Map.empty<Nat, StockMovement>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextCategoryId = 1;
  var nextItemId = 1;
  var nextMovementId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  public type UserProfile = {
    name : Text;
  };

  public type Category = {
    id : Nat;
    name : Text;
    description : Text;
  };

  public type Item = {
    id : Nat;
    name : Text;
    sku : Text;
    categoryId : Nat;
    description : Text;
    quantity : Nat;
    unit : Text;
    costPrice : Float;
    sellingPrice : Float;
    supplier : Text;
    lowStockThreshold : Nat;
    createdAt : Int;
    updatedAt : Int;
  };

  public type StockMovement = {
    id : Nat;
    itemId : Nat;
    movementType : Text; // "in" or "out"
    quantity : Nat;
    note : Text;
    timestamp : Int;
    createdBy : Principal;
  };

  public type DashboardStats = {
    totalItemsCount : Nat;
    totalInventoryValue : Float;
    lowStockCount : Nat;
    totalCategoriesCount : Nat;
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Category CRUD
  public shared ({ caller }) func createCategory(name : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create categories");
    };

    let id = nextCategoryId;
    nextCategoryId += 1;

    let category : Category = {
      id;
      name;
      description;
    };

    categories.add(id, category);
    id;
  };

  public shared ({ caller }) func updateCategory(id : Nat, name : Text, description : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update categories");
    };

    switch (categories.get(id)) {
      case (null) { Runtime.trap("Category not found") };
      case (?_) {
        let category : Category = {
          id;
          name;
          description;
        };
        categories.add(id, category);
      };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete categories");
    };

    if (not categories.containsKey(id)) {
      Runtime.trap("Category not found");
    };
    categories.remove(id);
  };

  public query ({ caller }) func getCategory(id : Nat) : async ?Category {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view categories");
    };
    categories.get(id);
  };

  public query ({ caller }) func getAllCategories() : async [Category] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view categories");
    };
    categories.values().toArray();
  };

  // Item CRUD
  public shared ({ caller }) func createItem(
    name : Text,
    sku : Text,
    categoryId : Nat,
    description : Text,
    quantity : Nat,
    unit : Text,
    costPrice : Float,
    sellingPrice : Float,
    supplier : Text,
    lowStockThreshold : Nat,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create items");
    };

    if (not categories.containsKey(categoryId)) {
      Runtime.trap("Category does not exist");
    };

    let id = nextItemId;
    nextItemId += 1;

    let now = Time.now();

    let item : Item = {
      id;
      name;
      sku;
      categoryId;
      description;
      quantity;
      unit;
      costPrice;
      sellingPrice;
      supplier;
      lowStockThreshold;
      createdAt = now;
      updatedAt = now;
    };

    items.add(id, item);
    id;
  };

  public shared ({ caller }) func updateItem(
    id : Nat,
    name : Text,
    sku : Text,
    categoryId : Nat,
    description : Text,
    unit : Text,
    costPrice : Float,
    sellingPrice : Float,
    supplier : Text,
    lowStockThreshold : Nat,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update items");
    };

    switch (items.get(id)) {
      case (null) { Runtime.trap("Item not found") };
      case (?existingItem) {
        if (not categories.containsKey(categoryId)) {
          Runtime.trap("Category does not exist");
        };

        let updatedItem : Item = {
          id;
          name;
          sku;
          categoryId;
          description;
          quantity = existingItem.quantity;
          unit;
          costPrice;
          sellingPrice;
          supplier;
          lowStockThreshold;
          createdAt = existingItem.createdAt;
          updatedAt = Time.now();
        };

        items.add(id, updatedItem);
      };
    };
  };

  public shared ({ caller }) func deleteItem(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete items");
    };

    switch (items.get(id)) {
      case (null) { Runtime.trap("Item not found") };
      case (?_) {
        items.remove(id);
      };
    };
  };

  public query ({ caller }) func getItem(id : Nat) : async ?Item {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view items");
    };
    items.get(id);
  };

  public query ({ caller }) func getAllItems() : async [Item] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view items");
    };
    items.values().toArray();
  };

  public query ({ caller }) func getItemsByCategory(categoryId : Nat) : async [Item] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view items");
    };
    items.values().toArray().filter(
      func(item) {
        item.categoryId == categoryId;
      }
    );
  };

  public query ({ caller }) func getLowStockItems() : async [Item] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view items");
    };
    items.values().toArray().filter(
      func(item) {
        item.quantity <= item.lowStockThreshold;
      }
    );
  };

  // Stock Movements
  public shared ({ caller }) func recordStockMovement(itemId : Nat, movementType : Text, quantity : Nat, note : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users and admins can record stock movements");
    };

    switch (items.get(itemId)) {
      case (null) { Runtime.trap("Item not found") };
      case (?item) {
        var newQuantity = item.quantity;
        if (movementType == "in") {
          newQuantity += quantity;
        } else if (movementType == "out") {
          if (quantity > item.quantity) {
            Runtime.trap("Insufficient stock");
          };
          newQuantity -= quantity;
        } else {
          Runtime.trap("Invalid movement type");
        };

        // Update item quantity
        let updatedItem : Item = {
          id = item.id;
          name = item.name;
          sku = item.sku;
          categoryId = item.categoryId;
          description = item.description;
          quantity = newQuantity;
          unit = item.unit;
          costPrice = item.costPrice;
          sellingPrice = item.sellingPrice;
          supplier = item.supplier;
          lowStockThreshold = item.lowStockThreshold;
          createdAt = item.createdAt;
          updatedAt = Time.now();
        };

        items.add(itemId, updatedItem);

        // Record movement
        let movementId = nextMovementId;
        nextMovementId += 1;

        let movement : StockMovement = {
          id = movementId;
          itemId;
          movementType;
          quantity;
          note;
          timestamp = Time.now();
          createdBy = caller;
        };

        stockMovements.add(movementId, movement);
        movementId;
      };
    };
  };

  public query ({ caller }) func getMovementsByItem(itemId : Nat) : async [StockMovement] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock movements");
    };
    let movements = List.empty<StockMovement>();
    for ((_, movement) in stockMovements.entries()) {
      if (movement.itemId == itemId) {
        movements.add(movement);
      };
    };
    movements.toArray();
  };

  public query ({ caller }) func getRecentMovements() : async [StockMovement] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock movements");
    };
    let allMovements = stockMovements.values().toArray();
    let sortedMovements = allMovements.sort(StockMovement.compareByTimestamp);

    let count = sortedMovements.size();
    if (count <= 20) {
      return sortedMovements;
    };

    sortedMovements.sliceToArray(0, 20);
  };

  // Dashboard Stats
  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard stats");
    };
    let totalItemsCount = items.size();
    var totalInventoryValue : Float = 0;
    var lowStockCount = 0;

    for ((_, item) in items.entries()) {
      totalInventoryValue += item.quantity.toFloat() * item.costPrice;
      if (item.quantity <= item.lowStockThreshold) {
        lowStockCount += 1;
      };
    };

    let stats : DashboardStats = {
      totalItemsCount;
      totalInventoryValue;
      lowStockCount;
      totalCategoriesCount = categories.size();
    };

    stats;
  };
};
