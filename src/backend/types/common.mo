module {
  // Cross-cutting identifiers and time types shared across domains.
  public type Id = Nat;
  // Signed nanoseconds from Time.now().
  public type Timestamp = Int;
  // UTC date as "YYYY-MM-DD".
  public type DateText = Text;
  // UTC time as "HHMM" or "HH:MM".
  public type TimeText = Text;
};
