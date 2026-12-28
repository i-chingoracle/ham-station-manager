import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Types "../types/contest";

module {
  public type SessionStore = Map.Map<Types.Id, Types.ContestSession>;
  public type ContestQsoStore = Map.Map<Types.Id, Types.ContestQSO>;

  // Contest templates and the exchange fields each requires for Cabrillo output.
  // The template id selects the exchange validation and Cabrillo QSO formatting.
  func templateRequiredExchanges(templateId : Types.ContestTemplateId) : [Text] {
    switch (templateId) {
      case ("ARRL-FD") { ["class", "section"] };
      case ("CQ-WW-SSB") { ["rst", "cqzone"] };
      case ("CQ-WW-CW") { ["rst", "cqzone"] };
      case ("CQ-WPX-SSB") { ["rst", "cqzone"] };
      case ("CQ-WPX-CW") { ["rst", "cqzone"] };
      case ("ARRL-SS-SSB") { ["prec", "check", "section"] };
      case ("ARRL-SS-CW") { ["prec", "check", "section"] };
      case (_) { [] };
    };
  };

  // Cabrillo CONTEST header value for a template id.
  func cabrilloContestName(templateId : Types.ContestTemplateId) : Text {
    switch (templateId) {
      case ("ARRL-FD") { "ARRL-FIELD-DAY" };
      case ("CQ-WW-SSB") { "CQ-WW-SSB" };
      case ("CQ-WW-CW") { "CQ-WW-CW" };
      case ("CQ-WPX-SSB") { "CQ-WPX-SSB" };
      case ("CQ-WPX-CW") { "CQ-WPX-CW" };
      case ("ARRL-SS-SSB") { "ARRL-SS-SSB" };
      case ("ARRL-SS-CW") { "ARRL-SS-CW" };
      case (_) { templateId };
    };
  };

  // Cabrillo mode token for a logged mode string.
  func cabrilloMode(mode : Text) : Text {
    let upper = mode.toUpper();
    if (upper == "SSB" or upper == "USB" or upper == "LSB" or upper == "AM" or upper == "FM") {
      "PH";
    } else if (upper == "CW") {
      "CW";
    } else if (upper == "RTTY") {
      "RY";
    } else {
      "DG";
    };
  };

  // Cabrillo band token for a logged band string (e.g. "20m" -> "20").
  func cabrilloBand(band : Text) : Text {
    let trimmed = band.trimEnd(#predicate(func c = c == 'm' or c == 'M'));
    trimmed;
  };

  // Normalize a UTC time to HHMM for Cabrillo (accepts "HH:MM" or "HHMM").
  func cabrilloTime(time : Text) : Text {
    time.replace(#text ":", "");
  };

  // Normalize a UTC date to YYYY-MM-DD for Cabrillo (accepts "YYYYMMDD").
  func cabrilloDate(date : Text) : Text {
    if (date.size() == 8 and not date.contains(#text "-")) {
      let chars = date.toArray();
      let y = Text.fromArray(chars.sliceToArray(0, 4));
      let m = Text.fromArray(chars.sliceToArray(4, 6));
      let d = Text.fromArray(chars.sliceToArray(6, 8));
      y # "-" # m # "-" # d;
    } else {
      date;
    };
  };

  func lookupOverride(overrides : [(Text, Text)], key : Text) : ?Text {
    switch (overrides.find(func(pair) = pair.0 == key)) {
      case (?(pair)) { ?pair.1 };
      case (null) { null };
    };
  };

  public func createSession(sessions : SessionStore, nextId : { var value : Nat }, input : Types.ContestSessionInput) : Types.Id {
    let id = nextId.value;
    nextId.value := id + 1;
    let session : Types.ContestSession = {
      id;
      templateId = input.templateId;
      name = input.name;
      operatorCall = input.operatorCall;
      startDatetime = Time.now();
      endDatetime = null;
      active = true;
      exchanges = input.exchanges;
      headers = input.headers;
      overrides = input.overrides;
    };
    sessions.add(id, session);
    id;
  };

  public func updateSession(sessions : SessionStore, id : Types.Id, input : Types.ContestSessionInput) : Bool {
    switch (sessions.get(id)) {
      case (null) { false };
      case (?existing) {
        let updated : Types.ContestSession = {
          id = existing.id;
          templateId = input.templateId;
          name = input.name;
          operatorCall = input.operatorCall;
          startDatetime = existing.startDatetime;
          endDatetime = existing.endDatetime;
          active = existing.active;
          exchanges = input.exchanges;
          headers = input.headers;
          overrides = input.overrides;
        };
        sessions.add(id, updated);
        true;
      };
    };
  };

  public func endSession(sessions : SessionStore, id : Types.Id) : Bool {
    switch (sessions.get(id)) {
      case (null) { false };
      case (?existing) {
        let updated : Types.ContestSession = {
          id = existing.id;
          templateId = existing.templateId;
          name = existing.name;
          operatorCall = existing.operatorCall;
          startDatetime = existing.startDatetime;
          endDatetime = ?Time.now();
          active = false;
          exchanges = existing.exchanges;
          headers = existing.headers;
          overrides = existing.overrides;
        };
        sessions.add(id, updated);
        true;
      };
    };
  };

  public func listSessions(sessions : SessionStore, includeInactive : Bool) : [Types.ContestSession] {
    let all = sessions.values().toArray();
    let filtered = if (includeInactive) {
      all;
    } else {
      all.filter(func(s) = s.active);
    };
    filtered.sort(func(a, b) = Nat.compare(b.id, a.id));
  };

  public func addQso(qsos : ContestQsoStore, nextId : { var value : Nat }, input : Types.ContestQSOInput) : Types.Id {
    let id = nextId.value;
    nextId.value := id + 1;
    let qso : Types.ContestQSO = {
      id;
      sessionId = input.sessionId;
      serialSent = input.serialSent;
      serialReceived = input.serialReceived;
      exchangeSent = input.exchangeSent;
      exchangeReceived = input.exchangeReceived;
      callSign = input.callSign;
      band = input.band;
      mode = input.mode;
      date = input.date;
      time = input.time;
      points = input.points;
      multiplier = input.multiplier;
      qsoId = input.qsoId;
    };
    qsos.add(id, qso);
    id;
  };

  public func listQsos(qsos : ContestQsoStore, sessionId : Types.Id) : [Types.ContestQSO] {
    let all = qsos.values().toArray();
    let filtered = all.filter(func(q) = q.sessionId == sessionId);
    filtered.sort(func(a, b) = Nat.compare(a.id, b.id));
  };

  public func deleteQso(qsos : ContestQsoStore, id : Types.Id) : Bool {
    switch (qsos.get(id)) {
      case (null) { false };
      case (?_) {
        qsos.remove(id);
        true;
      };
    };
  };

  // Duplicate detection: contacts in the same session matching on callsign, band
  // and mode (the standard contest duplicate rule). Returns the matching contacts.
  public func findDuplicates(qsos : ContestQsoStore, sessionId : Types.Id, callSign : Text, band : Text, mode : Text) : [Types.ContestQSO] {
    let targetCall = callSign.toUpper();
    let targetBand = band.toUpper();
    let targetMode = mode.toUpper();
    let all = qsos.values().toArray();
    all.filter(
      func(q) {
        q.sessionId == sessionId
        and q.callSign.toUpper() == targetCall
        and q.band.toUpper() == targetBand
        and q.mode.toUpper() == targetMode
      }
    );
  };

  public func cabrilloPreview(session : Types.ContestSession, qsos : [Types.ContestQSO], overrides : [(Text, Text)]) : Types.CabrilloPreview {
    let missing = List.empty<Text>();

    // Per-export overrides win over the overrides stored on the session, which in
    // turn win over the saved headers. This keeps historical submissions stable
    // when the operator profile changes later. `lookupOverride` returns the first
    // match, so the higher-priority per-export overrides are placed first.
    let effectiveOverrides = overrides.concat(session.overrides);

    // Header values: session saved headers, then per-export overrides win.
    let contestName = lookupOverride(effectiveOverrides, "CONTEST") ?? cabrilloContestName(session.templateId);
    let callsign = lookupOverride(effectiveOverrides, "CALLSIGN") ?? session.operatorCall;
    let categoryOperator = lookupOverride(effectiveOverrides, "CATEGORY-OPERATOR") ?? session.headers.operatorCategory;
    let categoryPower = lookupOverride(effectiveOverrides, "CATEGORY-POWER") ?? session.headers.power;
    let categoryMode = lookupOverride(effectiveOverrides, "CATEGORY-MODE") ?? session.headers.category;
    let club = lookupOverride(effectiveOverrides, "CLUB") ?? session.headers.club;
    let address = lookupOverride(effectiveOverrides, "ADDRESS") ?? session.headers.mailingAddress;
    let soapbox = lookupOverride(effectiveOverrides, "SOAPBOX") ?? session.headers.soapbox;

    if (callsign == "") { missing.add("CALLSIGN") };
    if (contestName == "") { missing.add("CONTEST") };
    if (categoryOperator == "") { missing.add("CATEGORY-OPERATOR") };
    if (categoryPower == "") { missing.add("CATEGORY-POWER") };

    let requiredExchanges = templateRequiredExchanges(session.templateId);

    let headerLines = List.empty<Text>();
    headerLines.add("START-OF-LOG: 3.0");
    headerLines.add("CONTEST: " # contestName);
    headerLines.add("CALLSIGN: " # callsign);
    headerLines.add("CATEGORY-OPERATOR: " # categoryOperator);
    headerLines.add("CATEGORY-POWER: " # categoryPower);
    headerLines.add("CATEGORY-MODE: " # categoryMode);
    if (club != "") { headerLines.add("CLUB: " # club) };
    if (address != "") { headerLines.add("ADDRESS: " # address) };
    if (soapbox != "") { headerLines.add("SOAPBOX: " # soapbox) };

    let qsoLines = List.empty<Text>();
    for (q in qsos.values()) {
      if (q.callSign == "") { missing.add("QSO " # q.id.toText() # ": CALL") };
      if (q.band == "") { missing.add("QSO " # q.id.toText() # ": BAND") };
      if (q.mode == "") { missing.add("QSO " # q.id.toText() # ": MODE") };
      if (q.date == "") { missing.add("QSO " # q.id.toText() # ": QSO_DATE") };
      if (q.time == "") { missing.add("QSO " # q.id.toText() # ": TIME_ON") };
      if (q.exchangeReceived == "") {
        for (field in requiredExchanges.values()) {
          missing.add("QSO " # q.id.toText() # ": " # field);
        };
      };
      let line = "QSO: "
        # cabrilloBand(q.band) # " "
        # cabrilloMode(q.mode) # " "
        # cabrilloDate(q.date) # " "
        # cabrilloTime(q.time) # " "
        # callsign # " "
        # q.serialSent.toText() # " "
        # q.exchangeSent # " "
        # q.callSign # " "
        # q.serialReceived.toText() # " "
        # q.exchangeReceived;
      qsoLines.add(line);
    };

    let body = headerLines.toArray().values().join("\n")
      # "\n"
      # qsoLines.toArray().values().join("\n")
      # "\nEND-OF-LOG:";

    { content = body; missingFields = missing.toArray() };
  };
};
