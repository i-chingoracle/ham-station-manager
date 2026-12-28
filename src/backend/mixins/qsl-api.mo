import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/qsl";
import QsoTypes "../types/qso";
import QslLib "../lib/qsl";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the signed-in operator's own state, registering them on first use.
  func qslUserState(caller : Principal) : State.UserState {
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

  public shared ({ caller }) func createQSLBatch(input : Types.QSLBatchInput) : async Types.QSLBatch {
    let state = qslUserState(caller);
    QslLib.create(state.qslBatches, state.nextId, input);
  };

  public shared ({ caller }) func updateQSLBatch(id : Types.Id, input : Types.QSLBatchInput) : async ?Types.QSLBatch {
    let state = qslUserState(caller);
    QslLib.update(state.qslBatches, id, input);
  };

  public shared ({ caller }) func deleteQSLBatch(id : Types.Id) : async Bool {
    let state = qslUserState(caller);
    QslLib.delete(state.qslBatches, id);
  };

  public query ({ caller }) func getQSLBatches() : async [Types.QSLBatch] {
    switch (userStates.get(caller)) {
      case (?state) { QslLib.list(state.qslBatches) };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func addQSOsToBatch(batchId : Types.Id, qsoIds : [Types.Id]) : async ?Types.QSLBatch {
    let state = qslUserState(caller);
    QslLib.addQsos(state.qslBatches, batchId, qsoIds);
  };

  public shared ({ caller }) func removeQSOsFromBatch(batchId : Types.Id, qsoIds : [Types.Id]) : async ?Types.QSLBatch {
    let state = qslUserState(caller);
    QslLib.removeQsos(state.qslBatches, batchId, qsoIds);
  };

  // Mark a batch sent and update each linked QSO's QSL sent status, date and method.
  public shared ({ caller }) func markBatchSent(batchId : Types.Id, sentDate : Text) : async ?Types.QSLBatch {
    let state = qslUserState(caller);
    switch (QslLib.markSent(state.qslBatches, batchId, sentDate)) {
      case (null) { null };
      case (?batch) {
        for (qsoId in batch.qsoIds.values()) {
          switch (state.qsos.get(qsoId)) {
            case (null) {};
            case (?qso) {
              let updated : QsoTypes.QSO = {
                qso with
                qslSentStatus = #Sent;
                qslSentDate = ?sentDate;
                qslSentMethod = ?#Bureau;
              };
              state.qsos.add(qsoId, updated);
            };
          };
        };
        ?batch;
      };
    };
  };
};
