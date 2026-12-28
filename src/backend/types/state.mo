import Map "mo:core/Map";
import Qso "qso";
import Profile "profile";
import Inventory "inventory";
import Awards "awards";
import Qsl "qsl";
import Contest "contest";
import Dxcc "dxcc";

module {
  // All durable records for one signed-in operator.
  public type UserState = {
    profile : { var value : ?Profile.OperatorProfile };
    qsos : Map.Map<Qso.Id, Qso.QSO>;
    awardCredits : Map.Map<Awards.Id, Awards.AwardCredit>;
    qslBatches : Map.Map<Qsl.Id, Qsl.QSLBatch>;
    equipmentItems : Map.Map<Inventory.Id, Inventory.EquipmentItem>;
    antennaSystems : Map.Map<Inventory.Id, Inventory.AntennaSystem>;
    contestSessions : Map.Map<Contest.Id, Contest.ContestSession>;
    contestQSOs : Map.Map<Contest.Id, Contest.ContestQSO>;
    dxccEntities : Map.Map<Nat, Dxcc.DxccEntity>;
    nextId : { var value : Nat };
  };
};
