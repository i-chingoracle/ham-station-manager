import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types/awards";
import QsoTypes "../types/qso";

module {
  public type CreditStore = Map.Map<Types.Id, Types.AwardCredit>;

  // The 50 U.S. states tracked by Worked All States.
  let wasStates : [Text] = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
    "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
    "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
    "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
    "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
  ];

  // DXCC Challenge eligible bands.
  let challengeBands : [Text] = [
    "160m", "80m", "40m", "30m", "20m", "17m", "15m", "12m", "10m",
  ];

  public func addCredit(store : CreditStore, nextId : { var value : Nat }, input : Types.AwardCreditInput) : Types.Id {
    let id = nextId.value;
    nextId.value := id + 1;
    store.add(id, {
      id;
      awardType = input.awardType;
      entityCode = input.entityCode;
      entityName = input.entityName;
      state = input.state;
      band = input.band;
      mode = input.mode;
      creditedDate = input.creditedDate;
      notes = input.notes;
    });
    id;
  };

  public func deleteCredit(store : CreditStore, id : Types.Id) : Bool {
    switch (store.get(id)) {
      case (null) { false };
      case (?_) {
        store.remove(id);
        true;
      };
    };
  };

  public func listCredits(store : CreditStore) : [Types.AwardCredit] {
    store.values().toArray().sort(func(a, b) = Nat.compare(a.id, b.id));
  };

  // ---- status helpers ----

  func isConfirmed(q : QsoTypes.QSO) : Bool {
    let qslConfirmed = switch (q.qslReceivedStatus) {
      case (#Received or #Confirmed) { true };
      case (_) { false };
    };
    qslConfirmed or q.lotwReceived;
  };

  func creditMatches(c : Types.AwardCredit, awardType : Types.AwardType, entityCode : ?Nat, state : ?Text, band : ?Text, mode : ?Text) : Bool {
    if (c.awardType != awardType) { return false };
    let entityOk = switch (c.entityCode, entityCode) {
      case (null, _) { true };
      case (_, null) { false };
      case (?a, ?b) { a == b };
    };
    let stateOk = switch (c.state, state) {
      case (null, _) { true };
      case (_, null) { false };
      case (?a, ?b) { a == b };
    };
    let bandOk = switch (c.band, band) {
      case (null, _) { true };
      case (_, null) { false };
      case (?a, ?b) { a == b };
    };
    let modeOk = switch (c.mode, mode) {
      case (null, _) { true };
      case (_, null) { false };
      case (?a, ?b) { a == b };
    };
    entityOk and stateOk and bandOk and modeOk;
  };

  func isCredited(credits : CreditStore, awardType : Types.AwardType, entityCode : ?Nat, state : ?Text, band : ?Text, mode : ?Text) : Bool {
    credits.values().any(func(c) = creditMatches(c, awardType, entityCode, state, band, mode));
  };

  // ---- gap analysis ----

  public func gapAnalysis(qsos : Map.Map<QsoTypes.Id, QsoTypes.QSO>, credits : CreditStore, awardType : Types.AwardType) : [Types.GapRow] {
    let rows = List.empty<Types.GapRow>();
    let all = qsos.values().toArray();
    switch (awardType) {
      case (#DXCC or #DXCC_CHALLENGE) {
        // One row per entity-band-mode slot that has at least one QSO.
        let seen = Map.empty<Text, ()>();
        for (q in all.values()) {
          switch (q.dxccEntityCode) {
            case (null) {};
            case (?code) {
              let key = code.toText() # "|" # q.band # "|" # q.mode;
              if (seen.get(key) == null) {
                seen.add(key, ());
                let matching = all.filter(func(x) = x.dxccEntityCode == ?code and x.band == q.band and x.mode == q.mode);
                let confirmed = matching.any(func(x) = isConfirmed(x));
                let credited = isCredited(credits, awardType, ?code, null, ?q.band, ?q.mode);
                rows.add({
                  entityCode = ?code;
                  entityName = q.dxccEntityName;
                  state = null;
                  band = ?q.band;
                  mode = ?q.mode;
                  status = { worked = true; confirmed; credited };
                  qsoIds = matching.map(func(x) = x.id);
                });
              };
            };
          };
        };
      };
      case (#WAS) {
        for (st in wasStates.values()) {
          let matching = all.filter(func(x) = x.state == ?st);
          if (matching.size() > 0) {
            let confirmed = matching.any(func(x) = isConfirmed(x));
            let credited = isCredited(credits, #WAS, null, ?st, null, null);
            rows.add({
              entityCode = null;
              entityName = null;
              state = ?st;
              band = null;
              mode = null;
              status = { worked = true; confirmed; credited };
              qsoIds = matching.map(func(x) = x.id);
            });
          };
        };
      };
      case (_) {
        // Generic awards: group by band/mode slots that have QSOs.
        let seen = Map.empty<Text, ()>();
        for (q in all.values()) {
          let key = q.band # "|" # q.mode;
          if (seen.get(key) == null) {
            seen.add(key, ());
            let matching = all.filter(func(x) = x.band == q.band and x.mode == q.mode);
            let confirmed = matching.any(func(x) = isConfirmed(x));
            let credited = isCredited(credits, awardType, null, null, ?q.band, ?q.mode);
            rows.add({
              entityCode = null;
              entityName = null;
              state = null;
              band = ?q.band;
              mode = ?q.mode;
              status = { worked = true; confirmed; credited };
              qsoIds = matching.map(func(x) = x.id);
            });
          };
        };
      };
    };
    rows.toArray();
  };

  // ---- DXCC Challenge matrix ----

  public func challengeMatrix(qsos : Map.Map<QsoTypes.Id, QsoTypes.QSO>, credits : CreditStore) : Types.ChallengeMatrix {
    let all = qsos.values().toArray();
    // Collect entity codes that appear in the log.
    let codeSet = Map.empty<Nat, ()>();
    for (q in all.values()) {
      switch (q.dxccEntityCode) {
        case (null) {};
        case (?code) { codeSet.add(code, ()) };
      };
    };
    let entityCodes = codeSet.keys().toArray().sort(func(a, b) = Nat.compare(a, b));
    let cells = List.empty<Types.ChallengeCell>();
    var qualifyingPairs = 0;
    for (code in entityCodes.values()) {
      for (band in challengeBands.values()) {
        let matching = all.filter(func(x) = x.dxccEntityCode == ?code and x.band == band);
        let worked = matching.size() > 0;
        let confirmed = matching.any(func(x) = isConfirmed(x));
        let credited = isCredited(credits, #DXCC_CHALLENGE, ?code, null, ?band, null);
        if (worked) { qualifyingPairs += 1 };
        cells.add({
          entityCode = code;
          band;
          status = { worked; confirmed; credited };
        });
      };
    };
    {
      entityCodes;
      bands = challengeBands;
      cells = cells.toArray();
      qualifyingPairs;
    };
  };

  // ---- WAS summary ----

  public func wasSummary(qsos : Map.Map<QsoTypes.Id, QsoTypes.QSO>, credits : CreditStore) : Types.WasSummary {
    let all = qsos.values().toArray();
    var worked = 0;
    var confirmed = 0;
    var credited = 0;
    let missing = List.empty<Text>();
    let ambiguous = List.empty<Text>();
    for (st in wasStates.values()) {
      let matching = all.filter(func(x) = x.state == ?st);
      if (matching.size() > 0) {
        worked += 1;
        if (matching.any(func(x) = isConfirmed(x))) { confirmed += 1 };
        if (isCredited(credits, #WAS, null, ?st, null, null)) { credited += 1 };
      } else {
        missing.add(st);
      };
    };
    // Flag QSOs whose STATE is present but not a recognized state code.
    let seenAmbiguous = Map.empty<Text, ()>();
    for (q in all.values()) {
      switch (q.state) {
        case (null) {};
        case (?s) {
          if (s != "" and not wasStates.contains(s) and seenAmbiguous.get(s) == null) {
            seenAmbiguous.add(s, ());
            ambiguous.add(s);
          };
        };
      };
    };
    {
      worked;
      confirmed;
      credited;
      missingStates = missing.toArray();
      ambiguousStates = ambiguous.toArray();
    };
  };
};
