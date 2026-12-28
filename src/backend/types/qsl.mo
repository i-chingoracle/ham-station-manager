import Common "common";

module {
  public type Id = Common.Id;

  public type BatchStatus = {
    #Draft;
    #Ready;
    #Sent;
    #Received;
  };

  // A named QSL bureau batch with linked contact identifiers.
  public type QSLBatch = {
    id : Id;
    name : Text;
    destination : Text;
    status : BatchStatus;
    createdDate : Common.DateText;
    sentDate : ?Common.DateText;
    notes : Text;
    qsoIds : [Id];
  };

  public type QSLBatchInput = {
    name : Text;
    destination : Text;
    notes : Text;
  };
};
