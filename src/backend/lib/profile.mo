import Types "../types/profile";

module {
  public func get(profile : { var value : ?Types.OperatorProfile }) : ?Types.OperatorProfile {
    profile.value;
  };

  public func set(profile : { var value : ?Types.OperatorProfile }, input : Types.OperatorProfile) : () {
    profile.value := ?input;
  };
};
