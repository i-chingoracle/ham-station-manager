import Qso "qso";
import Profile "profile";
import Inventory "inventory";
import Awards "awards";
import Qsl "qsl";
import Contest "contest";

module {
  // A single export payload covering all durable station data.
  public type BackupPayload = {
    version : Nat;
    exportedAt : Int;
    qsos : [Qso.QSO];
    profile : ?Profile.OperatorProfile;
    inventory : [Inventory.EquipmentItem];
    antennaSystems : [Inventory.AntennaSystem];
    awardCredits : [Awards.AwardCredit];
    qslBatches : [Qsl.QSLBatch];
    contestSessions : [Contest.ContestSession];
    contestQSOs : [Contest.ContestQSO];
  };

  public type RestoreResult = {
    qsos : Nat;
    inventory : Nat;
    awardCredits : Nat;
    qslBatches : Nat;
    contestSessions : Nat;
  };
};
