import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/profile";
import ProfileLib "../lib/profile";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the caller's own durable state, trapping for anonymous or
  // unregistered callers so the profile stays private.
  func profileState(caller : Principal) : State.UserState {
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

  public query ({ caller }) func getOperatorProfile() : async ?Types.OperatorProfile {
    let state = profileState(caller);
    ProfileLib.get(state.profile);
  };

  public shared ({ caller }) func setOperatorProfile(input : Types.OperatorProfile) : async () {
    let state = profileState(caller);
    ProfileLib.set(state.profile, input);
  };
};
