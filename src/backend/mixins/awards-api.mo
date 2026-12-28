import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/awards";
import AwardsLib "../lib/awards";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the signed-in operator's own state, registering them on first use.
  func awardsUserState(caller : Principal) : State.UserState {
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

  public shared ({ caller }) func addAwardCredit(input : Types.AwardCreditInput) : async Types.Id {
    let state = awardsUserState(caller);
    AwardsLib.addCredit(state.awardCredits, state.nextId, input);
  };

  public shared ({ caller }) func deleteAwardCredit(id : Types.Id) : async Bool {
    let state = awardsUserState(caller);
    AwardsLib.deleteCredit(state.awardCredits, id);
  };

  public query ({ caller }) func getAwardCredits() : async [Types.AwardCredit] {
    switch (userStates.get(caller)) {
      case (?state) { AwardsLib.listCredits(state.awardCredits) };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getAwardGapAnalysis(awardType : Types.AwardType) : async [Types.GapRow] {
    switch (userStates.get(caller)) {
      case (?state) { AwardsLib.gapAnalysis(state.qsos, state.awardCredits, awardType) };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getChallengeMatrix() : async Types.ChallengeMatrix {
    switch (userStates.get(caller)) {
      case (?state) { AwardsLib.challengeMatrix(state.qsos, state.awardCredits) };
      case (null) { { entityCodes = []; bands = []; cells = []; qualifyingPairs = 0 } };
    };
  };

  public query ({ caller }) func getWasSummary() : async Types.WasSummary {
    switch (userStates.get(caller)) {
      case (?state) { AwardsLib.wasSummary(state.qsos, state.awardCredits) };
      case (null) { { worked = 0; confirmed = 0; credited = 0; missingStates = []; ambiguousStates = [] } };
    };
  };
};
