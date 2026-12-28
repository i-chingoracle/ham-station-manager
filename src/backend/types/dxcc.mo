import Common "common";

module {
  // A current DXCC entity with its ADIF entity code.
  public type DxccEntity = {
    code : Nat;
    name : Text;
    prefix : Text;
    continent : Text;
    cqZone : Nat;
    ituZone : Nat;
    isDeleted : Bool;
  };

  // Provenance for the seeded reference list.
  public type DxccSource = {
    sourceName : Text;
    revisionDate : Common.DateText;
  };
};
