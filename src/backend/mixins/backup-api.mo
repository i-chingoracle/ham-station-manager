import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import State "../types/state";
import Types "../types/backup";
import BackupLib "../lib/backup";

mixin (
  userStates : Map.Map<Principal, State.UserState>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Resolve the signed-in operator's own state, registering them on first use.
  func backupUserState(caller : Principal) : State.UserState {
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

  public query ({ caller }) func exportBackup() : async Types.BackupPayload {
    switch (userStates.get(caller)) {
      case (?state) { BackupLib.exportAll(state) };
      case (null) {
        {
          version = 1;
          exportedAt = 0;
          qsos = [];
          profile = null;
          inventory = [];
          antennaSystems = [];
          awardCredits = [];
          qslBatches = [];
          contestSessions = [];
          contestQSOs = [];
        };
      };
    };
  };

  public shared ({ caller }) func restoreBackup(payload : Types.BackupPayload) : async Types.RestoreResult {
    let state = backupUserState(caller);
    BackupLib.restoreAll(state, payload);
  };
};
