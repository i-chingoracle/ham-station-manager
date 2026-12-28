import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/backup";
import State "../types/state";

module {
  // Snapshot every durable record for one operator into a single payload.
  public func exportAll(state : State.UserState) : Types.BackupPayload {
    {
      version = 1;
      exportedAt = Time.now();
      qsos = state.qsos.values().toArray();
      profile = state.profile.value;
      inventory = state.equipmentItems.values().toArray();
      antennaSystems = state.antennaSystems.values().toArray();
      awardCredits = state.awardCredits.values().toArray();
      qslBatches = state.qslBatches.values().toArray();
      contestSessions = state.contestSessions.values().toArray();
      contestQSOs = state.contestQSOs.values().toArray();
    };
  };

  // Replace the operator's records with the payload's contents. Ids are
  // preserved; the id counter is advanced past every restored id so later
  // creates never collide.
  public func restoreAll(state : State.UserState, payload : Types.BackupPayload) : Types.RestoreResult {
    state.qsos.clear();
    for (q in payload.qsos.values()) { state.qsos.add(q.id, q) };

    state.equipmentItems.clear();
    for (item in payload.inventory.values()) { state.equipmentItems.add(item.id, item) };

    state.antennaSystems.clear();
    for (sys in payload.antennaSystems.values()) { state.antennaSystems.add(sys.id, sys) };

    state.awardCredits.clear();
    for (c in payload.awardCredits.values()) { state.awardCredits.add(c.id, c) };

    state.qslBatches.clear();
    for (b in payload.qslBatches.values()) { state.qslBatches.add(b.id, b) };

    state.contestSessions.clear();
    for (s in payload.contestSessions.values()) { state.contestSessions.add(s.id, s) };

    state.contestQSOs.clear();
    for (cq in payload.contestQSOs.values()) { state.contestQSOs.add(cq.id, cq) };

    state.profile.value := payload.profile;

    // Advance the shared id counter past every restored id.
    var maxId = state.nextId.value;
    for (q in payload.qsos.values()) { if (q.id >= maxId) { maxId := q.id + 1 } };
    for (item in payload.inventory.values()) { if (item.id >= maxId) { maxId := item.id + 1 } };
    for (sys in payload.antennaSystems.values()) { if (sys.id >= maxId) { maxId := sys.id + 1 } };
    for (c in payload.awardCredits.values()) { if (c.id >= maxId) { maxId := c.id + 1 } };
    for (b in payload.qslBatches.values()) { if (b.id >= maxId) { maxId := b.id + 1 } };
    for (s in payload.contestSessions.values()) { if (s.id >= maxId) { maxId := s.id + 1 } };
    for (cq in payload.contestQSOs.values()) { if (cq.id >= maxId) { maxId := cq.id + 1 } };
    state.nextId.value := maxId;

    {
      qsos = payload.qsos.size();
      inventory = payload.inventory.size();
      awardCredits = payload.awardCredits.size();
      qslBatches = payload.qslBatches.size();
      contestSessions = payload.contestSessions.size();
    };
  };
};
