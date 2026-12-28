import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/qso";
import QsoLib "../lib/qso";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Require a registered, non-anonymous caller and return their state.
  func requireUser(caller : Principal) : State.UserState {
    if (caller.isAnonymous()) {
      Runtime.trap("Authentication required");
    };
    ignore AccessControl.getUserRole(accessControlState, caller);
    switch (userStates.get(caller)) {
      case (?s) { s };
      case (null) {
        let s : State.UserState = {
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
        userStates.add(caller, s);
        s;
      };
    };
  };

  public shared ({ caller }) func createQSO(input : Types.QSOInput) : async Types.Id {
    let state = requireUser(caller);
    QsoLib.create(state.qsos, state.nextId, input);
  };

  public shared ({ caller }) func updateQSO(id : Types.Id, input : Types.QSOInput) : async Bool {
    let state = requireUser(caller);
    QsoLib.update(state.qsos, id, input);
  };

  public shared ({ caller }) func deleteQSO(id : Types.Id) : async Bool {
    let state = requireUser(caller);
    QsoLib.delete(state.qsos, id);
  };

  public query ({ caller }) func getQSO(id : Types.Id) : async ?Types.QSO {
    let state = requireUser(caller);
    QsoLib.get(state.qsos, id);
  };

  public query ({ caller }) func getQSOs(filter : ?Types.QSOFilter) : async [Types.QSO] {
    let state = requireUser(caller);
    QsoLib.list(state.qsos, filter);
  };

  public query ({ caller }) func previewAdifImport(text : Text) : async Types.AdifImportPreview {
    ignore requireUser(caller);
    QsoLib.parseAdif(text);
  };

  public shared ({ caller }) func importAdif(text : Text, skipDuplicates : Bool) : async Types.AdifImportResult {
    let state = requireUser(caller);
    QsoLib.importAdif(state.qsos, state.nextId, text, skipDuplicates);
  };

  public query ({ caller }) func exportAdif(filter : ?Types.QSOFilter) : async Text {
    let state = requireUser(caller);
    QsoLib.exportAdif(state.qsos, filter);
  };
};
