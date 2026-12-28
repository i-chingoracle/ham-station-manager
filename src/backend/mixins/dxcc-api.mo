import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/dxcc";
import DxccLib "../lib/dxcc";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the signed-in operator's own state, registering them on first use.
  func dxccUserState(caller : Principal) : State.UserState {
    AccessControl.initialize(accessControlState, caller);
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
          dxccEntities = DxccLib.seedEntities();
          nextId = { var value = 0 };
        };
        userStates.add(caller, state);
        state;
      };
    };
  };

  public query ({ caller }) func getDxccEntities() : async [Types.DxccEntity] {
    let state = dxccUserState(caller);
    DxccLib.listCurrent(state.dxccEntities);
  };

  public query ({ caller }) func getDeletedDxccEntities() : async [Types.DxccEntity] {
    let state = dxccUserState(caller);
    DxccLib.listDeleted(state.dxccEntities);
  };

  public query ({ caller }) func getDxccSource() : async Types.DxccSource {
    ignore dxccUserState(caller);
    DxccLib.source();
  };
};
