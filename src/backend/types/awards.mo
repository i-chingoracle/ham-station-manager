import Common "common";

module {
  public type Id = Common.Id;

  public type AwardType = {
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

  // A recorded award credit, stored separately from QSL confirmation.
  public type AwardCredit = {
    id : Id;
    awardType : AwardType;
    entityCode : ?Nat;
    entityName : ?Text;
    state : ?Text;
    band : ?Text;
    mode : ?Text;
    creditedDate : ?Common.DateText;
    notes : Text;
  };

  public type AwardCreditInput = {
    awardType : AwardType;
    entityCode : ?Nat;
    entityName : ?Text;
    state : ?Text;
    band : ?Text;
    mode : ?Text;
    creditedDate : ?Common.DateText;
    notes : Text;
  };

  // Worked / confirmed / credited status for one entity-band-mode slot.
  public type AwardStatus = {
    worked : Bool;
    confirmed : Bool;
    credited : Bool;
  };

  // One row of gap analysis.
  public type GapRow = {
    entityCode : ?Nat;
    entityName : ?Text;
    state : ?Text;
    band : ?Text;
    mode : ?Text;
    status : AwardStatus;
    qsoIds : [Id];
  };

  // One cell of the DXCC Challenge matrix.
  public type ChallengeCell = {
    entityCode : Nat;
    band : Text;
    status : AwardStatus;
  };

  public type ChallengeMatrix = {
    entityCodes : [Nat];
    bands : [Text];
    cells : [ChallengeCell];
    qualifyingPairs : Nat;
  };

  public type WasSummary = {
    worked : Nat;
    confirmed : Nat;
    credited : Nat;
    missingStates : [Text];
    ambiguousStates : [Text];
  };
};
