import Common "common";

module {
  public type Id = Common.Id;
  public type DateText = Common.DateText;
  public type TimeText = Common.TimeText;

  public type QSLStatus = {
    #No;
    #Requested;
    #Queued;
    #Sent;
    #Received;
    #Confirmed;
  };

  public type QSLMethod = {
    #Direct;
    #Bureau;
    #Electronic;
    #Manager;
    #Other;
  };

  public type PropagationMode = {
    #EME;
    #Satellite;
    #MeteorScatter;
    #Aurora;
    #SporadicE;
  };

  // A logged contact. `adifExtra` preserves unrecognized and
  // application-defined ADIF fields keyed by tag name.
  public type QSO = {
    id : Id;
    callSign : Text;
    date : DateText;
    time : TimeText;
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
    qslSentDate : ?DateText;
    qslSentMethod : ?QSLMethod;
    qslReceivedStatus : QSLStatus;
    qslReceivedDate : ?DateText;
    qslReceivedMethod : ?QSLMethod;
    lotwSent : Bool;
    lotwReceived : Bool;
    stationSetupId : ?Id;
    notes : Text;
    adifExtra : [(Text, Text)];
  };

  // Input for creating a QSO; the backend assigns the id.
  public type QSOInput = {
    callSign : Text;
    date : DateText;
    time : TimeText;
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
    qslSentDate : ?DateText;
    qslSentMethod : ?QSLMethod;
    qslReceivedStatus : QSLStatus;
    qslReceivedDate : ?DateText;
    qslReceivedMethod : ?QSLMethod;
    lotwSent : Bool;
    lotwReceived : Bool;
    stationSetupId : ?Id;
    notes : Text;
    adifExtra : [(Text, Text)];
  };

  // Filter for log queries.
  public type QSOFilter = {
    callSign : ?Text;
    band : ?Text;
    mode : ?Text;
    dxccEntityCode : ?Nat;
    state : ?Text;
    fromDate : ?DateText;
    toDate : ?DateText;
  };

  // A single parsed ADIF record with per-record errors.
  public type AdifRecord = {
    fields : [(Text, Text)];
    errors : [Text];
  };

  public type AdifImportPreview = {
    records : [AdifRecord];
    totalRecords : Nat;
    errorCount : Nat;
  };

  public type AdifImportResult = {
    imported : Nat;
    skippedDuplicates : Nat;
    errors : [Text];
  };
};
