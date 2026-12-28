import Map "mo:core/Map";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Types "../types/qsl";

module {
  public type BatchStore = Map.Map<Types.Id, Types.QSLBatch>;

  // Current UTC date as "YYYY-MM-DD" for a batch's created date.
  func todayUtc() : Text {
    let seconds = Time.now() / 1_000_000_000;
    let days = seconds / 86_400;
    // Civil-from-days (Howard Hinnant) for a Unix day count.
    let z = days + 719_468;
    let era = (if (z >= 0) { z } else { z - 146_096 }) / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1_460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if (mp < 10) { mp + 3 } else { mp - 9 };
    let year = if (m <= 2) { y + 1 } else { y };
    pad(Int.abs(year), 4) # "-" # pad(Int.abs(m), 2) # "-" # pad(Int.abs(d), 2);
  };

  func pad(n : Nat, width : Nat) : Text {
    var s = n.toText();
    while (s.size() < width) {
      s := "0" # s;
    };
    s;
  };

  public func create(store : BatchStore, nextId : { var value : Nat }, input : Types.QSLBatchInput) : Types.QSLBatch {
    let id = nextId.value;
    nextId.value := id + 1;
    let batch : Types.QSLBatch = {
      id;
      name = input.name;
      destination = input.destination;
      status = #Draft;
      createdDate = todayUtc();
      sentDate = null;
      notes = input.notes;
      qsoIds = [];
    };
    store.add(id, batch);
    batch;
  };

  public func update(store : BatchStore, id : Types.Id, input : Types.QSLBatchInput) : ?Types.QSLBatch {
    switch (store.get(id)) {
      case (null) { null };
      case (?batch) {
        let updated : Types.QSLBatch = {
          batch with
          name = input.name;
          destination = input.destination;
          notes = input.notes;
        };
        store.add(id, updated);
        ?updated;
      };
    };
  };

  public func delete(store : BatchStore, id : Types.Id) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.remove(id);
        true;
      };
    };
  };

  public func list(store : BatchStore) : [Types.QSLBatch] {
    store.values().toArray();
  };

  // Merge new ids into the batch, skipping ids already linked.
  public func addQsos(store : BatchStore, batchId : Types.Id, qsoIds : [Types.Id]) : ?Types.QSLBatch {
    switch (store.get(batchId)) {
      case (null) { null };
      case (?batch) {
        var merged = batch.qsoIds;
        for (qsoId in qsoIds.values()) {
          if (not merged.contains(qsoId)) {
            merged := merged.concat([qsoId]);
          };
        };
        let updated : Types.QSLBatch = { batch with qsoIds = merged };
        store.add(batchId, updated);
        ?updated;
      };
    };
  };

  public func removeQsos(store : BatchStore, batchId : Types.Id, qsoIds : [Types.Id]) : ?Types.QSLBatch {
    switch (store.get(batchId)) {
      case (null) { null };
      case (?batch) {
        let kept = batch.qsoIds.filter(func qsoId = not qsoIds.contains(qsoId));
        let updated : Types.QSLBatch = { batch with qsoIds = kept };
        store.add(batchId, updated);
        ?updated;
      };
    };
  };

  // Mark a batch sent, recording the sent date and status.
  public func markSent(store : BatchStore, batchId : Types.Id, sentDate : Text) : ?Types.QSLBatch {
    switch (store.get(batchId)) {
      case (null) { null };
      case (?batch) {
        let updated : Types.QSLBatch = {
          batch with
          status = #Sent;
          sentDate = ?sentDate;
        };
        store.add(batchId, updated);
        ?updated;
      };
    };
  };
};
