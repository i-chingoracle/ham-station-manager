import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/contest";
import ContestLib "../lib/contest";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the signed-in operator's own state, registering them on first use.
  func contestUserState(caller : Principal) : State.UserState {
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
          dxccEntities = Map.empty();
          nextId = { var value = 0 };
        };
        userStates.add(caller, state);
        state;
      };
    };
  };

  public shared ({ caller }) func createContestSession(input : Types.ContestSessionInput) : async Types.Id {
    let state = contestUserState(caller);
    ContestLib.createSession(state.contestSessions, state.nextId, input);
  };

  public shared ({ caller }) func updateContestSession(id : Types.Id, input : Types.ContestSessionInput) : async Bool {
    let state = contestUserState(caller);
    ContestLib.updateSession(state.contestSessions, id, input);
  };

  public shared ({ caller }) func endContestSession(id : Types.Id) : async Bool {
    let state = contestUserState(caller);
    ContestLib.endSession(state.contestSessions, id);
  };

  public query ({ caller }) func getContestSessions(includeInactive : Bool) : async [Types.ContestSession] {
    switch (userStates.get(caller)) {
      case (?state) { ContestLib.listSessions(state.contestSessions, includeInactive) };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func addContestQSO(input : Types.ContestQSOInput) : async Types.Id {
    let state = contestUserState(caller);
    ContestLib.addQso(state.contestQSOs, state.nextId, input);
  };

  public query ({ caller }) func getContestQSOs(sessionId : Types.Id) : async [Types.ContestQSO] {
    switch (userStates.get(caller)) {
      case (?state) { ContestLib.listQsos(state.contestQSOs, sessionId) };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func deleteContestQSO(id : Types.Id) : async Bool {
    let state = contestUserState(caller);
    ContestLib.deleteQso(state.contestQSOs, id);
  };

  public query ({ caller }) func findContestDuplicates(sessionId : Types.Id, callSign : Text, band : Text, mode : Text) : async [Types.ContestQSO] {
    switch (userStates.get(caller)) {
      case (?state) { ContestLib.findDuplicates(state.contestQSOs, sessionId, callSign, band, mode) };
      case (null) { [] };
    };
  };

  public query ({ caller }) func previewCabrillo(sessionId : Types.Id, overrides : [(Text, Text)]) : async Types.CabrilloPreview {
    switch (userStates.get(caller)) {
      case (null) { { content = ""; missingFields = ["No contest session found"] } };
      case (?state) {
        switch (state.contestSessions.get(sessionId)) {
          case (null) { { content = ""; missingFields = ["No contest session found"] } };
          case (?session) {
            let qsos = ContestLib.listQsos(state.contestQSOs, sessionId);
            ContestLib.cabrilloPreview(session, qsos, overrides);
          };
        };
      };
    };
  };
};
