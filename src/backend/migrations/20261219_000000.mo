import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";

module {
  // Inline every project type a stable field references; the chain must not import project files.

  // ---- Old (deployed) types ----
  type OldPropagationMode = {
    #EME;
    #Satellite;
    #MeteorScatter;
    #Aurora;
    #SporadicE;
  };

  type OldQSO = {
    antenna : ?Text;
    antennaId : ?Nat;
    band : Text;
    callSign : Text;
    contest : ?Text;
    continent : Text;
    country : Text;
    cqZone : Nat;
    date : Text;
    entity : Text;
    frequency : ?Float;
    gridSquare : ?Text;
    ituZone : Nat;
    lotwConfirmed : Bool;
    lotwUploaded : Bool;
    mode : Text;
    notes : Text;
    operatorName : ?Text;
    potaRef : ?Text;
    power : ?Nat;
    propagationMode : ?OldPropagationMode;
    qslReceived : Bool;
    qslSent : Bool;
    qth : ?Text;
    rstReceived : Text;
    rstSent : Text;
    sotaRef : ?Text;
    state : ?Text;
    time : Text;
  };

  type OldOperatorProfile = {
    additionalCallSigns : [Text];
    arrlNumber : Text;
    callSign : Text;
    club : Text;
    cqZone : Nat;
    entity : Text;
    frn : Text;
    gridSquare : Text;
    ituZone : Nat;
    licenseClass : Text;
    licenseExpiration : Text;
    location : Text;
    mailingAddress : Text;
    name : Text;
    part97Notes : Text;
    qth : Text;
  };

  type OldAwardType = {
    #DXCC;
    #WAS;
    #WAC;
    #VUCC;
    #SOTA;
    #POTA;
    #WPX;
    #DXCC_CHALLENGE;
    #CUSTOM;
  };

  type OldDxccEntity = {
    continent : Text;
    cqZone : Nat;
    dxccNumber : Nat;
    isActive : Bool;
    ituZone : Nat;
    name : Text;
    prefix : Text;
  };

  type OldContestSession = {
    active : Bool;
    bands : [Text];
    endDatetime : ?Int;
    exchangeSent : Text;
    id : Nat;
    mode : Text;
    name : Text;
    operatorCall : Text;
    operatorClass : Text;
    powerCategory : Text;
    startDatetime : Int;
  };

  type OldContestQSO = {
    band : Text;
    callSign : Text;
    date : Text;
    exchangeReceived : Text;
    exchangeSent : Text;
    id : Nat;
    mode : Text;
    multiplier : Bool;
    points : Nat;
    serialReceived : Nat;
    serialSent : Nat;
    sessionId : Nat;
    time : Text;
  };

  type OldQSLBatch = {
    bureau : Text;
    id : Nat;
    name : Text;
    qsoIds : [Nat];
    receivedDate : ?Text;
    sentDate : ?Text;
  };

  type OldEquipmentCategory = {
    #Accessories;
    #Amplifier;
    #Antenna;
    #Computer;
    #Feedline;
    #Interface;
    #Keyer;
    #Other;
    #PowerSupply;
    #Receiver;
    #Rotator;
    #Transceiver;
  };

  type OldEquipmentCondition = {
    #Excellent;
    #Fair;
    #Good;
    #Poor;
  };

  type OldEquipmentStatus = {
    #ForSale;
    #InUse;
    #OnLoan;
    #Retired;
    #Spare;
  };

  type OldLoanRecord = {
    conditionNotes : Text;
    contactName : Text;
    dateOut : Text;
    expectedReturn : Text;
    isLent : Bool;
    returnDate : ?Text;
  };

  type OldMaintenanceRecord = {
    cost : Float;
    date : Text;
    description : Text;
    notes : Text;
    performedBy : Text;
  };

  type OldEquipmentItem = {
    category : OldEquipmentCategory;
    condition : OldEquipmentCondition;
    currentValue : Float;
    description : Text;
    id : Nat;
    loan : ?OldLoanRecord;
    location : Text;
    maintenance : [OldMaintenanceRecord];
    manufacturer : Text;
    model : Text;
    name : Text;
    notes : Text;
    purchaseDate : Text;
    purchasePrice : Float;
    serialNumber : Text;
    status : OldEquipmentStatus;
  };

  type OldAntennaType = {
    #Dipole;
    #Dish;
    #HexBeam;
    #Loop;
    #MagneticLoop;
    #Other;
    #Quad;
    #Vertical;
    #WireAntenna;
    #Yagi;
  };

  type OldConnectorType = {
    #BNC;
    #NType;
    #OtherConnector;
    #SO239;
  };

  type OldFeedlineType = {
    #CoaxLMR400;
    #CoaxRG58;
    #CoaxRG8;
    #LadderLine;
    #OpenWire;
    #OtherFeedline;
  };

  type OldAntennaSystem = {
    antennaType : OldAntennaType;
    azimuth : ?Float;
    bands : [Text];
    connector : OldConnectorType;
    feedlineLength : Float;
    feedlineType : OldFeedlineType;
    gain : ?Float;
    heightAGL : ?Float;
    id : Nat;
    inService : Bool;
    installationDate : Text;
    location : Text;
    maxPower : ?Nat;
    name : Text;
    notes : Text;
  };

  type OldBandCondition = {
    aIndex : Nat;
    date : Text;
    kIndex : Nat;
    notes : Text;
    sfi : Nat;
    sn : Nat;
  };

  type OldReminder = {
    category : Text;
    completed : Bool;
    description : Text;
    dueDate : Text;
    title : Text;
  };

  type OldUserState = {
    antennas : Map.Map<Nat, OldAntennaSystem>;
    awards : Set.Set<OldAwardType>;
    bandConditions : List.List<OldBandCondition>;
    contestQSOs : Map.Map<Nat, OldContestQSO>;
    contestSessions : Map.Map<Nat, OldContestSession>;
    entities : Map.Map<Text, OldDxccEntity>;
    equipItems : Map.Map<Nat, OldEquipmentItem>;
    nextId : Nat;
    operator : ?OldOperatorProfile;
    qslBatches : Map.Map<Nat, OldQSLBatch>;
    qsos : Map.Map<Nat, OldQSO>;
    reminders : Map.Map<Nat, OldReminder>;
  };

  type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    userStates : Map.Map<Principal, OldUserState>;
  };

  // ---- New types ----
  type Id = Nat;

  type QSLStatus = {
    #No;
    #Requested;
    #Queued;
    #Sent;
    #Received;
    #Confirmed;
  };

  type QSLMethod = {
    #Direct;
    #Bureau;
    #Electronic;
    #Manager;
    #Other;
  };

  type QSO = {
    id : Id;
    callSign : Text;
    date : Text;
    time : Text;
    band : Text;
    frequency : ?Float;
    mode : Text;
    submode : ?Text;
    rstSent : Text;
    rstReceived : Text;
    dxccEntityCode : ?Nat;
    dxccEntityName : ?Text;
    state : ?Text;
    gridSquare : ?Text;
    contestExchangeSent : ?Text;
    contestExchangeReceived : ?Text;
    qslSentStatus : QSLStatus;
    qslSentDate : ?Text;
    qslSentMethod : ?QSLMethod;
    qslReceivedStatus : QSLStatus;
    qslReceivedDate : ?Text;
    qslReceivedMethod : ?QSLMethod;
    lotwSent : Bool;
    lotwReceived : Bool;
    stationSetupId : ?Id;
    notes : Text;
    adifExtra : [(Text, Text)];
  };

  type OperatorProfile = {
    operatorCallSign : Text;
    stationCallSign : Text;
    name : Text;
    location : Text;
    gridSquare : Text;
    club : Text;
    mailingAddress : Text;
    contestCategory : Text;
    contestPower : Text;
  };

  type AwardType = {
    #DXCC;
    #WAS;
    #WAC;
    #VUCC;
    #SOTA;
    #POTA;
    #WPX;
    #DXCC_CHALLENGE;
    #CUSTOM;
  };

  type AwardCredit = {
    id : Id;
    awardType : AwardType;
    entityCode : ?Nat;
    entityName : ?Text;
    state : ?Text;
    band : ?Text;
    mode : ?Text;
    creditedDate : ?Text;
    notes : Text;
  };

  type DxccEntity = {
    code : Nat;
    name : Text;
    prefix : Text;
    continent : Text;
    cqZone : Nat;
    ituZone : Nat;
    isDeleted : Bool;
  };

  type ExchangeDefinition = {
    name : Text;
    required : Bool;
    description : Text;
  };

  type SubmissionHeaders = {
    category : Text;
    power : Text;
    operatorCategory : Text;
    club : Text;
    mailingAddress : Text;
    soapbox : Text;
  };

  type ContestSession = {
    id : Id;
    templateId : Text;
    name : Text;
    operatorCall : Text;
    startDatetime : Int;
    endDatetime : ?Int;
    active : Bool;
    exchanges : [ExchangeDefinition];
    headers : SubmissionHeaders;
    overrides : [(Text, Text)];
  };

  type ContestQSO = {
    id : Id;
    sessionId : Id;
    serialSent : Nat;
    serialReceived : Nat;
    exchangeSent : Text;
    exchangeReceived : Text;
    callSign : Text;
    band : Text;
    mode : Text;
    date : Text;
    time : Text;
    points : Nat;
    multiplier : Bool;
    qsoId : ?Id;
  };

  type BatchStatus = {
    #Draft;
    #Ready;
    #Sent;
    #Received;
  };

  type QSLBatch = {
    id : Id;
    name : Text;
    destination : Text;
    status : BatchStatus;
    createdDate : Text;
    sentDate : ?Text;
    notes : Text;
    qsoIds : [Id];
  };

  type EquipmentCategory = {
    #Radio;
    #Amplifier;
    #Tuner;
    #Antenna;
    #Feedline;
    #Accessory;
    #Other;
  };

  type EquipmentCondition = {
    #Excellent;
    #Good;
    #Fair;
    #Poor;
  };

  type EquipmentItem = {
    id : Id;
    category : EquipmentCategory;
    model : Text;
    serialNumber : Text;
    purchaseDate : ?Text;
    condition : EquipmentCondition;
    notes : Text;
    archived : Bool;
  };

  type AntennaSystem = {
    id : Id;
    name : Text;
    componentIds : [Id];
    notes : Text;
    archived : Bool;
  };

  type UserState = {
    profile : { var value : ?OperatorProfile };
    qsos : Map.Map<Id, QSO>;
    awardCredits : Map.Map<Id, AwardCredit>;
    qslBatches : Map.Map<Id, QSLBatch>;
    equipmentItems : Map.Map<Id, EquipmentItem>;
    antennaSystems : Map.Map<Id, AntennaSystem>;
    contestSessions : Map.Map<Id, ContestSession>;
    contestQSOs : Map.Map<Id, ContestQSO>;
    dxccEntities : Map.Map<Nat, DxccEntity>;
    nextId : { var value : Nat };
  };

  type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    userStates : Map.Map<Principal, UserState>;
  };

  // ---- Transformations ----

  func mapQso(old : OldQSO) : QSO {
    {
      id = 0;
      callSign = old.callSign;
      date = old.date;
      time = old.time;
      band = old.band;
      frequency = old.frequency;
      mode = old.mode;
      submode = null;
      rstSent = old.rstSent;
      rstReceived = old.rstReceived;
      dxccEntityCode = null;
      dxccEntityName = if (old.entity == "") { null } else { ?old.entity };
      state = old.state;
      gridSquare = old.gridSquare;
      contestExchangeSent = null;
      contestExchangeReceived = null;
      qslSentStatus = if (old.qslSent) { #Sent } else { #No };
      qslSentDate = null;
      qslSentMethod = null;
      qslReceivedStatus = if (old.qslReceived) { #Received } else { #No };
      qslReceivedDate = null;
      qslReceivedMethod = null;
      lotwSent = old.lotwUploaded;
      lotwReceived = old.lotwConfirmed;
      stationSetupId = null;
      notes = old.notes;
      adifExtra = [];
    };
  };

  func mapProfile(old : OldOperatorProfile) : OperatorProfile {
    {
      operatorCallSign = old.callSign;
      stationCallSign = old.callSign;
      name = old.name;
      location = old.location;
      gridSquare = old.gridSquare;
      club = old.club;
      mailingAddress = old.mailingAddress;
      contestCategory = "";
      contestPower = "";
    };
  };

  func mapDxcc(old : OldDxccEntity) : DxccEntity {
    {
      code = old.dxccNumber;
      name = old.name;
      prefix = old.prefix;
      continent = old.continent;
      cqZone = old.cqZone;
      ituZone = old.ituZone;
      isDeleted = not old.isActive;
    };
  };

  func mapContestSession(old : OldContestSession) : ContestSession {
    {
      id = old.id;
      templateId = "";
      name = old.name;
      operatorCall = old.operatorCall;
      startDatetime = old.startDatetime;
      endDatetime = old.endDatetime;
      active = old.active;
      exchanges = [];
      headers = {
        category = old.operatorClass;
        power = old.powerCategory;
        operatorCategory = "";
        club = "";
        mailingAddress = "";
        soapbox = "";
      };
      overrides = [];
    };
  };

  func mapContestQso(old : OldContestQSO) : ContestQSO {
    {
      id = old.id;
      sessionId = old.sessionId;
      serialSent = old.serialSent;
      serialReceived = old.serialReceived;
      exchangeSent = old.exchangeSent;
      exchangeReceived = old.exchangeReceived;
      callSign = old.callSign;
      band = old.band;
      mode = old.mode;
      date = old.date;
      time = old.time;
      points = old.points;
      multiplier = old.multiplier;
      qsoId = null;
    };
  };

  func mapQslBatch(old : OldQSLBatch) : QSLBatch {
    {
      id = old.id;
      name = old.name;
      destination = old.bureau;
      status = if (old.receivedDate != null) { #Received } else if (old.sentDate != null) {
        #Sent;
      } else { #Draft };
      createdDate = "";
      sentDate = old.sentDate;
      notes = "";
      qsoIds = old.qsoIds;
    };
  };

  func mapEquipmentCategory(old : OldEquipmentCategory) : EquipmentCategory {
    switch (old) {
      case (#Accessories) { #Accessory };
      case (#Amplifier) { #Amplifier };
      case (#Antenna) { #Antenna };
      case (#Computer) { #Other };
      case (#Feedline) { #Feedline };
      case (#Interface) { #Other };
      case (#Keyer) { #Accessory };
      case (#Other) { #Other };
      case (#PowerSupply) { #Accessory };
      case (#Receiver) { #Radio };
      case (#Rotator) { #Accessory };
      case (#Transceiver) { #Radio };
    };
  };

  func mapEquipmentItem(old : OldEquipmentItem) : EquipmentItem {
    {
      id = old.id;
      category = mapEquipmentCategory(old.category);
      model = if (old.model != "") { old.model } else { old.name };
      serialNumber = old.serialNumber;
      purchaseDate = if (old.purchaseDate == "") { null } else { ?old.purchaseDate };
      condition = old.condition;
      notes = old.notes;
      archived = switch (old.status) { case (#Retired) { true }; case (_) { false } };
    };
  };

  func mapAntennaSystem(old : OldAntennaSystem) : AntennaSystem {
    {
      id = old.id;
      name = old.name;
      componentIds = [];
      notes = old.notes;
      archived = not old.inService;
    };
  };

  func mapUserState(old : OldUserState) : UserState {
    let qsos = old.qsos.map<Nat, OldQSO, QSO>(func(_k, v) { mapQso(v) });
    let dxccEntities = Map.empty<Nat, DxccEntity>();
    for ((_k, v) in old.entities.entries()) {
      dxccEntities.add(v.dxccNumber, mapDxcc(v));
    };
    let contestSessions = old.contestSessions.map<Nat, OldContestSession, ContestSession>(
      func(_k, v) { mapContestSession(v) }
    );
    let contestQSOs = old.contestQSOs.map<Nat, OldContestQSO, ContestQSO>(func(_k, v) {
      mapContestQso(v)
    });
    let qslBatches = old.qslBatches.map<Nat, OldQSLBatch, QSLBatch>(func(_k, v) { mapQslBatch(v) });
    let equipmentItems = old.equipItems.map<Nat, OldEquipmentItem, EquipmentItem>(func(_k, v) {
      mapEquipmentItem(v)
    });
    let antennaSystems = old.antennas.map<Nat, OldAntennaSystem, AntennaSystem>(func(_k, v) {
      mapAntennaSystem(v)
    });
    {
      profile = { var value = switch (old.operator) { case (?p) { ?mapProfile(p) }; case null { null } } };
      qsos;
      awardCredits = Map.empty();
      qslBatches;
      equipmentItems;
      antennaSystems;
      contestSessions;
      contestQSOs;
      dxccEntities;
      nextId = { var value = old.nextId };
    };
  };

  public func migration(old : OldActor) : NewActor {
    let userStates = old.userStates.map<Principal, OldUserState, UserState>(func(_k, v) {
      mapUserState(v)
    });
    {
      accessControlState = old.accessControlState;
      userStates;
    };
  };
};
