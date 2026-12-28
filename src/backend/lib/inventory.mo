import Map "mo:core/Map";
import Types "../types/inventory";

module {
  public type ItemStore = Map.Map<Types.Id, Types.EquipmentItem>;
  public type SystemStore = Map.Map<Types.Id, Types.AntennaSystem>;

  public func addItem(store : ItemStore, nextId : { var value : Nat }, input : Types.EquipmentItemInput) : Types.Id {
    let id = nextId.value;
    nextId.value := id + 1;
    store.add(id, {
      id;
      category = input.category;
      model = input.model;
      serialNumber = input.serialNumber;
      purchaseDate = input.purchaseDate;
      condition = input.condition;
      notes = input.notes;
      archived = input.archived;
    });
    id;
  };

  public func updateItem(store : ItemStore, id : Types.Id, input : Types.EquipmentItemInput) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.add(id, {
          id;
          category = input.category;
          model = input.model;
          serialNumber = input.serialNumber;
          purchaseDate = input.purchaseDate;
          condition = input.condition;
          notes = input.notes;
          archived = input.archived;
        });
        true;
      };
    };
  };

  public func deleteItem(store : ItemStore, id : Types.Id) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.remove(id);
        true;
      };
    };
  };

  public func listItems(store : ItemStore, includeArchived : Bool) : [Types.EquipmentItem] {
    let all = store.values().toArray();
    if (includeArchived) {
      all;
    } else {
      all.filter(func item = not item.archived);
    };
  };

  public func addSystem(store : SystemStore, nextId : { var value : Nat }, input : Types.AntennaSystemInput) : Types.Id {
    let id = nextId.value;
    nextId.value := id + 1;
    store.add(id, {
      id;
      name = input.name;
      componentIds = input.componentIds;
      notes = input.notes;
      archived = input.archived;
    });
    id;
  };

  public func updateSystem(store : SystemStore, id : Types.Id, input : Types.AntennaSystemInput) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.add(id, {
          id;
          name = input.name;
          componentIds = input.componentIds;
          notes = input.notes;
          archived = input.archived;
        });
        true;
      };
    };
  };

  public func deleteSystem(store : SystemStore, id : Types.Id) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.remove(id);
        true;
      };
    };
  };

  public func listSystems(store : SystemStore, includeArchived : Bool) : [Types.AntennaSystem] {
    let all = store.values().toArray();
    if (includeArchived) {
      all;
    } else {
      all.filter(func sys = not sys.archived);
    };
  };
};
