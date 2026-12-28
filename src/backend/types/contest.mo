import Common "common";

module {
  public type Id = Common.Id;
  public type Timestamp = Common.Timestamp;

  // A contest template identifier (e.g. "ARRL-FD", "CQ-WW-SSB").
  public type ContestTemplateId = Text;

  public type ExchangeDefinition = {
    name : Text;
    required : Bool;
    description : Text;
  };

  // Saved submission headers, auto-populated from the operator profile.
  public type SubmissionHeaders = {
    category : Text;
    power : Text;
    operatorCategory : Text;
    club : Text;
    mailingAddress : Text;
    soapbox : Text;
  };

  public type ContestSession = {
    id : Id;
    templateId : ContestTemplateId;
    name : Text;
    operatorCall : Text;
    startDatetime : Timestamp;
    endDatetime : ?Timestamp;
    active : Bool;
    exchanges : [ExchangeDefinition];
    headers : SubmissionHeaders;
    // Per-session overrides applied on top of the profile defaults.
    overrides : [(Text, Text)];
  };

  public type ContestSessionInput = {
    templateId : ContestTemplateId;
    name : Text;
    operatorCall : Text;
    exchanges : [ExchangeDefinition];
    headers : SubmissionHeaders;
    overrides : [(Text, Text)];
  };

  public type ContestQSO = {
    id : Id;
    sessionId : Id;
    serialSent : Nat;
    serialReceived : Nat;
    exchangeSent : Text;
    exchangeReceived : Text;
    callSign : Text;
    band : Text;
    mode : Text;
    date : Common.DateText;
    time : Common.TimeText;
    points : Nat;
    multiplier : Bool;
    // Link to the logged QSO, when one was created.
    qsoId : ?Id;
  };

  public type ContestQSOInput = {
    sessionId : Id;
    serialSent : Nat;
    serialReceived : Nat;
    exchangeSent : Text;
    exchangeReceived : Text;
    callSign : Text;
    band : Text;
    mode : Text;
    date : Common.DateText;
    time : Common.TimeText;
    points : Nat;
    multiplier : Bool;
    qsoId : ?Id;
  };

  public type CabrilloPreview = {
    content : Text;
    missingFields : [Text];
  };
};
