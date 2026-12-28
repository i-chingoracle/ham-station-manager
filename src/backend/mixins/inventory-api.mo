import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/inventory";
import InventoryLib "../lib/inventory";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the caller's own durable state, trapping for anonymous or
  // unregistered callers so every read and write stays private.
  func stationState(caller : Principal) : State.UserState {
    ignore AccessControl.getUserRole(accessControlState, caller);
    switch (userStates.get(caller)) {
      case (?state) { state };
      case (null) {
        let state : State.UserState = {
          profile = { var value = null };
          qsos = Map.empty();
          awardCredits = Map.empty();
          qslBatches = Map.empty();
          equipmentItems = Map.empty();
          antennaSystems = Map.empty();
          contestSessions = Map.empty();
          contestQSOs = Map.empty();
          dxccEntities = Map.empty();
          nextId = { var value = 0 };
        };
        userStates.add(caller, state);
        state;
      };
    };
  };

  public shared ({ caller }) func addEquipmentItem(input : Types.EquipmentItemInput) : async Types.Id {
    let state = stationState(caller);
    InventoryLib.addItem(state.equipmentItems, state.nextId, input);
  };

  public shared ({ caller }) func updateEquipmentItem(id : Types.Id, input : Types.EquipmentItemInput) : async Bool {
    let state = stationState(caller);
    InventoryLib.updateItem(state.equipmentItems, id, input);
  };

  public shared ({ caller }) func deleteEquipmentItem(id : Types.Id) : async Bool {
    let state = stationState(caller);
    InventoryLib.deleteItem(state.equipmentItems, id);
  };

  public query ({ caller }) func getEquipmentItems(includeArchived : Bool) : async [Types.EquipmentItem] {
    let state = stationState(caller);
    InventoryLib.listItems(state.equipmentItems, includeArchived);
  };

  public shared ({ caller }) func addAntennaSystem(input : Types.AntennaSystemInput) : async Types.Id {
    let state = stationState(caller);
    InventoryLib.addSystem(state.antennaSystems, state.nextId, input);
  };

  public shared ({ caller }) func updateAntennaSystem(id : Types.Id, input : Types.AntennaSystemInput) : async Bool {
    let state = stationState(caller);
    InventoryLib.updateSystem(state.antennaSystems, id, input);
  };

  public shared ({ caller }) func deleteAntennaSystem(id : Types.Id) : async Bool {
    let state = stationState(caller);
    InventoryLib.deleteSystem(state.antennaSystems, id);
  };

  public query ({ caller }) func getAntennaSystems(includeArchived : Bool) : async [Types.AntennaSystem] {
    let state = stationState(caller);
    InventoryLib.listSystems(state.antennaSystems, includeArchived);
  };
};
