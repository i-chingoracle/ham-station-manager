import Common "common";

module {
  public type Id = Common.Id;

  public type EquipmentCategory = {
    #Radio;
    #Amplifier;
    #Tuner;
    #Antenna;
    #Feedline;
    #Accessory;
    #Other;
  };

  public type EquipmentCondition = {
    #Excellent;
    #Good;
    #Fair;
    #Poor;
  };

  public type EquipmentItem = {
    id : Id;
    category : EquipmentCategory;
    model : Text;
    serialNumber : Text;
    purchaseDate : ?Common.DateText;
    condition : EquipmentCondition;
    notes : Text;
    archived : Bool;
  };

  public type EquipmentItemInput = {
    category : EquipmentCategory;
    model : Text;
    serialNumber : Text;
    purchaseDate : ?Common.DateText;
    condition : EquipmentCondition;
    notes : Text;
    archived : Bool;
  };

  // An antenna system grouping component items.
  public type AntennaSystem = {
    id : Id;
    name : Text;
    componentIds : [Id];
    notes : Text;
    archived : Bool;
  };

  public type AntennaSystemInput = {
    name : Text;
    componentIds : [Id];
    notes : Text;
    archived : Bool;
  };
};
