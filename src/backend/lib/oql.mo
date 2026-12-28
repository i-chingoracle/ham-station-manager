import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import OQL "mo:caffeineai-oql";
import Entity "mo:caffeineai-oql/Entity";
import ListEntity "mo:caffeineai-oql/ListEntity";
import PrincipalValue "mo:caffeineai-oql/PrincipalValue";
import NatValue "mo:caffeineai-oql/NatValue";
import IntValue "mo:caffeineai-oql/IntValue";
import TextValue "mo:caffeineai-oql/TextValue";
import BoolValue "mo:caffeineai-oql/BoolValue";
import State "../types/state";
import QsoTypes "../types/qso";
import AwardsTypes "../types/awards";
import QslTypes "../types/qsl";
import InventoryTypes "../types/inventory";
import ContestTypes "../types/contest";

module {
  // Flat, all-primitive row shapes. Each carries the owning operator principal
  // so the entity can be scoped per user. Keeping rows flat (no nested generic
  // wrapper) avoids the compiler's deep type-inference path.
  public type ContactRow = {
    owner : Principal;
    id : Nat;
    callSign : Text;
    date : Text;
    time : Text;
    band : Text;
    mode : Text;
    submode : Text;
    dxccEntityCode : Nat;
    dxccEntityName : Text;
    state : Text;
    gridSquare : Text;
    lotwReceived : Bool;
    notes : Text;
  };

  public type AwardCreditRow = {
    owner : Principal;
    id : Nat;
    awardType : Text;
    entityCode : Nat;
    entityName : Text;
    state : Text;
    band : Text;
    mode : Text;
    creditedDate : Text;
    notes : Text;
  };

  public type QslBatchRow = {
    owner : Principal;
    id : Nat;
    name : Text;
    destination : Text;
    status : Text;
    createdDate : Text;
    sentDate : Text;
    notes : Text;
    qsoCount : Nat;
  };

  public type EquipmentRow = {
    owner : Principal;
    id : Nat;
    category : Text;
    model : Text;
    serialNumber : Text;
    purchaseDate : Text;
    condition : Text;
    notes : Text;
    archived : Bool;
  };

  public type AntennaRow = {
    owner : Principal;
    id : Nat;
    name : Text;
    componentCount : Nat;
    notes : Text;
    archived : Bool;
  };

  public type ContestSessionRow = {
    owner : Principal;
    id : Nat;
    templateId : Text;
    name : Text;
    operatorCall : Text;
    startDatetime : Int;
    endDatetime : Int;
    active : Bool;
  };

  public type ContestContactRow = {
    owner : Principal;
    id : Nat;
    sessionId : Nat;
    callSign : Text;
    band : Text;
    mode : Text;
    date : Text;
    time : Text;
    serialSent : Nat;
    serialReceived : Nat;
    points : Nat;
    multiplier : Bool;
  };

  // Build the OQL entity declarations for every per-operator collection.
  // Each entity is scoped to the signed-in caller's own rows.
  public func entities(userStates : Map.Map<Principal, State.UserState>) : [Entity.Decl] {
    let anyP = Principal.fromText("aaaaa-aa");

    [
      contacts(userStates).toEntityManual("contact", "Contact", "id")
        .sample(sampleContact(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("callSign", func(r) = r.callSign)
        .payload("date", func(r) = r.date)
        .payload("time", func(r) = r.time)
        .payload("band", func(r) = r.band)
        .payload("mode", func(r) = r.mode)
        .payload("submode", func(r) = r.submode)
        .payload("dxccEntityCode", func(r) = r.dxccEntityCode)
        .payload("dxccEntityName", func(r) = r.dxccEntityName)
        .payload("state", func(r) = r.state)
        .payload("gridSquare", func(r) = r.gridSquare)
        .payload("lotwReceived", func(r) = r.lotwReceived)
        .payload("notes", func(r) = r.notes)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      credits(userStates).toEntityManual("awardCredit", "AwardCredit", "id")
        .sample(sampleCredit(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("awardType", func(r) = r.awardType)
        .payload("entityCode", func(r) = r.entityCode)
        .payload("entityName", func(r) = r.entityName)
        .payload("state", func(r) = r.state)
        .payload("band", func(r) = r.band)
        .payload("mode", func(r) = r.mode)
        .payload("creditedDate", func(r) = r.creditedDate)
        .payload("notes", func(r) = r.notes)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      batches(userStates).toEntityManual("qslBatch", "QSLBatch", "id")
        .sample(sampleBatch(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("name", func(r) = r.name)
        .payload("destination", func(r) = r.destination)
        .payload("status", func(r) = r.status)
        .payload("createdDate", func(r) = r.createdDate)
        .payload("sentDate", func(r) = r.sentDate)
        .payload("notes", func(r) = r.notes)
        .payload("qsoCount", func(r) = r.qsoCount)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      equipment(userStates).toEntityManual("equipment", "EquipmentItem", "id")
        .sample(sampleEquipment(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("category", func(r) = r.category)
        .payload("model", func(r) = r.model)
        .payload("serialNumber", func(r) = r.serialNumber)
        .payload("purchaseDate", func(r) = r.purchaseDate)
        .payload("condition", func(r) = r.condition)
        .payload("notes", func(r) = r.notes)
        .payload("archived", func(r) = r.archived)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      antennas(userStates).toEntityManual("antennaSystem", "AntennaSystem", "id")
        .sample(sampleAntenna(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("name", func(r) = r.name)
        .payload("componentCount", func(r) = r.componentCount)
        .payload("notes", func(r) = r.notes)
        .payload("archived", func(r) = r.archived)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      sessions(userStates).toEntityManual("contestSession", "ContestSession", "id")
        .sample(sampleSession(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("templateId", func(r) = r.templateId)
        .payload("name", func(r) = r.name)
        .payload("operatorCall", func(r) = r.operatorCall)
        .payload("startDatetime", func(r) = r.startDatetime)
        .payload("endDatetime", func(r) = r.endDatetime)
        .payload("active", func(r) = r.active)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),

      contestQsos(userStates).toEntityManual("contestContact", "ContestQSO", "id")
        .sample(sampleContestQso(anyP))
        .payload("owner", func(r) = r.owner)
        .payload("id", func(r) = r.id)
        .payload("sessionId", func(r) = r.sessionId)
        .payload("callSign", func(r) = r.callSign)
        .payload("band", func(r) = r.band)
        .payload("mode", func(r) = r.mode)
        .payload("date", func(r) = r.date)
        .payload("time", func(r) = r.time)
        .payload("serialSent", func(r) = r.serialSent)
        .payload("serialReceived", func(r) = r.serialReceived)
        .payload("points", func(r) = r.points)
        .payload("multiplier", func(r) = r.multiplier)
        .ownedBy("owner")
        .scopedPerUser()
        .build(),
    ];
  };

  // ---- row builders ----

  func contacts(userStates : Map.Map<Principal, State.UserState>) : List.List<ContactRow> {
    let out = List.empty<ContactRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, q) in state.qsos.entries()) {
        out.add({
          owner;
          id = q.id;
          callSign = q.callSign;
          date = q.date;
          time = q.time;
          band = q.band;
          mode = q.mode;
          submode = q.submode ?? "";
          dxccEntityCode = q.dxccEntityCode ?? 0;
          dxccEntityName = q.dxccEntityName ?? "";
          state = q.state ?? "";
          gridSquare = q.gridSquare ?? "";
          lotwReceived = q.lotwReceived;
          notes = q.notes;
        });
      };
    };
    out;
  };

  func credits(userStates : Map.Map<Principal, State.UserState>) : List.List<AwardCreditRow> {
    let out = List.empty<AwardCreditRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, c) in state.awardCredits.entries()) {
        out.add({
          owner;
          id = c.id;
          awardType = awardTypeText(c.awardType);
          entityCode = c.entityCode ?? 0;
          entityName = c.entityName ?? "";
          state = c.state ?? "";
          band = c.band ?? "";
          mode = c.mode ?? "";
          creditedDate = c.creditedDate ?? "";
          notes = c.notes;
        });
      };
    };
    out;
  };

  func batches(userStates : Map.Map<Principal, State.UserState>) : List.List<QslBatchRow> {
    let out = List.empty<QslBatchRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, b) in state.qslBatches.entries()) {
        out.add({
          owner;
          id = b.id;
          name = b.name;
          destination = b.destination;
          status = batchStatusText(b.status);
          createdDate = b.createdDate;
          sentDate = b.sentDate ?? "";
          notes = b.notes;
          qsoCount = b.qsoIds.size();
        });
      };
    };
    out;
  };

  func equipment(userStates : Map.Map<Principal, State.UserState>) : List.List<EquipmentRow> {
    let out = List.empty<EquipmentRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, e) in state.equipmentItems.entries()) {
        out.add({
          owner;
          id = e.id;
          category = equipmentCategoryText(e.category);
          model = e.model;
          serialNumber = e.serialNumber;
          purchaseDate = e.purchaseDate ?? "";
          condition = equipmentConditionText(e.condition);
          notes = e.notes;
          archived = e.archived;
        });
      };
    };
    out;
  };

  func antennas(userStates : Map.Map<Principal, State.UserState>) : List.List<AntennaRow> {
    let out = List.empty<AntennaRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, a) in state.antennaSystems.entries()) {
        out.add({
          owner;
          id = a.id;
          name = a.name;
          componentCount = a.componentIds.size();
          notes = a.notes;
          archived = a.archived;
        });
      };
    };
    out;
  };

  func sessions(userStates : Map.Map<Principal, State.UserState>) : List.List<ContestSessionRow> {
    let out = List.empty<ContestSessionRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, s) in state.contestSessions.entries()) {
        out.add({
          owner;
          id = s.id;
          templateId = s.templateId;
          name = s.name;
          operatorCall = s.operatorCall;
          startDatetime = s.startDatetime;
          endDatetime = s.endDatetime ?? 0;
          active = s.active;
        });
      };
    };
    out;
  };

  func contestQsos(userStates : Map.Map<Principal, State.UserState>) : List.List<ContestContactRow> {
    let out = List.empty<ContestContactRow>();
    for ((owner, state) in userStates.entries()) {
      for ((_id, q) in state.contestQSOs.entries()) {
        out.add({
          owner;
          id = q.id;
          sessionId = q.sessionId;
          callSign = q.callSign;
          band = q.band;
          mode = q.mode;
          date = q.date;
          time = q.time;
          serialSent = q.serialSent;
          serialReceived = q.serialReceived;
          points = q.points;
          multiplier = q.multiplier;
        });
      };
    };
    out;
  };

  // ---- variant -> text ----

  func awardTypeText(t : AwardsTypes.AwardType) : Text {
    switch (t) {
      case (#DXCC) { "DXCC" };
      case (#WAS) { "WAS" };
      case (#WAC) { "WAC" };
      case (#VUCC) { "VUCC" };
      case (#SOTA) { "SOTA" };
      case (#POTA) { "POTA" };
      case (#WPX) { "WPX" };
      case (#DXCC_CHALLENGE) { "DXCC_CHALLENGE" };
      case (#CUSTOM) { "CUSTOM" };
    };
  };

  func batchStatusText(s : QslTypes.BatchStatus) : Text {
    switch (s) {
      case (#Draft) { "Draft" };
      case (#Ready) { "Ready" };
      case (#Sent) { "Sent" };
      case (#Received) { "Received" };
    };
  };

  func equipmentCategoryText(c : InventoryTypes.EquipmentCategory) : Text {
    switch (c) {
      case (#Radio) { "Radio" };
      case (#Amplifier) { "Amplifier" };
      case (#Tuner) { "Tuner" };
      case (#Antenna) { "Antenna" };
      case (#Feedline) { "Feedline" };
      case (#Accessory) { "Accessory" };
      case (#Other) { "Other" };
    };
  };

  func equipmentConditionText(c : InventoryTypes.EquipmentCondition) : Text {
    switch (c) {
      case (#Excellent) { "Excellent" };
      case (#Good) { "Good" };
      case (#Fair) { "Fair" };
      case (#Poor) { "Poor" };
    };
  };

  // ---- sample rows ----

  func sampleContact(owner : Principal) : ContactRow {
    {
      owner;
      id = 0;
      callSign = "";
      date = "";
      time = "";
      band = "";
      mode = "";
      submode = "";
      dxccEntityCode = 0;
      dxccEntityName = "";
      state = "";
      gridSquare = "";
      lotwReceived = false;
      notes = "";
    };
  };

  func sampleCredit(owner : Principal) : AwardCreditRow {
    {
      owner;
      id = 0;
      awardType = "DXCC";
      entityCode = 0;
      entityName = "";
      state = "";
      band = "";
      mode = "";
      creditedDate = "";
      notes = "";
    };
  };

  func sampleBatch(owner : Principal) : QslBatchRow {
    {
      owner;
      id = 0;
      name = "";
      destination = "";
      status = "Draft";
      createdDate = "";
      sentDate = "";
      notes = "";
      qsoCount = 0;
    };
  };

  func sampleEquipment(owner : Principal) : EquipmentRow {
    {
      owner;
      id = 0;
      category = "Radio";
      model = "";
      serialNumber = "";
      purchaseDate = "";
      condition = "Good";
      notes = "";
      archived = false;
    };
  };

  func sampleAntenna(owner : Principal) : AntennaRow {
    {
      owner;
      id = 0;
      name = "";
      componentCount = 0;
      notes = "";
      archived = false;
    };
  };

  func sampleSession(owner : Principal) : ContestSessionRow {
    {
      owner;
      id = 0;
      templateId = "";
      name = "";
      operatorCall = "";
      startDatetime = 0;
      endDatetime = 0;
      active = false;
    };
  };

  func sampleContestQso(owner : Principal) : ContestContactRow {
    {
      owner;
      id = 0;
      sessionId = 0;
      callSign = "";
      band = "";
      mode = "";
      date = "";
      time = "";
      serialSent = 0;
      serialReceived = 0;
      points = 0;
      multiplier = false;
    };
  };
};
