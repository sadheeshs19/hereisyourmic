import Foundation

/// The same shape as toWidget() in src/lib/rules.ts and widget_snapshot() on the server.
struct PadData: Codable {
  struct Line: Codable, Hashable { var t: String; var c: Bool; var d: Bool; var m: Bool }
  struct Stroke: Codable { var c: String; var w: Double; var p: [Double] }
  struct Art: Codable { var k: String; var strokes: [Stroke]?; var thumb: String? }
  struct Game: Codable { var k: String; var game: String }

  var partner: String?
  var theme = "rose"
  var font = "hand"
  var paper = "ruled"
  var since: String?
  var updatedAt: String?
  var by: String?
  var lines: [Line] = []
  var art: Art?
  var line: Game?

  var name: String { partner ?? "Your partner" }
  var updated: Date? { updatedAt.flatMap(PadData.date) }

  /// Postgres sends up to six decimals, which Apple's reader does not accept, so they are cut off.
  static func date(_ s: String) -> Date? {
    ISO8601DateFormatter().date(from: s.replacingOccurrences(of: #"\.\d+"#, with: "", options: .regularExpression))
  }
  /// Day 1 is the day they got together.
  func days(on now: Date) -> Int? {
    guard let since else { return nil }
    let f = DateFormatter()
    f.locale = Locale(identifier: "en_US_POSIX")
    f.dateFormat = "yyyy-MM-dd"
    guard let start = f.date(from: since) else { return nil }
    let c = Calendar(identifier: .gregorian)
    return (c.dateComponents([.day], from: c.startOfDay(for: start), to: c.startOfDay(for: now)).day ?? 0) + 1
  }
  var gameText: String? {
    guard let line else { return nil }
    let names = ["daily": "Daily question", "picks": "This or That", "ttt": "Tic-tac-toe", "chain": "Word chain", "drawing": "Guess my drawing"]
    switch line.k {
    case "turn": return "Your turn: \(names[line.game] ?? "a game")"
    case "answered": return "\(name) answered. Your turn"
    default: return "Waiting for \(name)"
    }
  }
  var myMove: Bool { line.map { $0.k != "waiting" } ?? false }
}

/// What the app leaves in the App Group (see src/lib/widget.ts).
enum Shared {
  static let store = UserDefaults(suiteName: "group.com.snowpark.twopad")
  static func text(_ key: String) -> String { store?.string(forKey: key) ?? "" }
  static var demo: Bool { text("demo") == "1" }
  static var lock: String { text("lock") }
  static var pad: PadData? { read(Data(text("pad").utf8)) }
  static func read(_ d: Data) -> PadData? { d.isEmpty ? nil : try? JSONDecoder().decode(PadData.self, from: d) }

  private static func request(_ function: String, _ body: [String: String]) -> URLRequest? {
    guard !text("api").isEmpty, let url = URL(string: text("api") + "/rest/v1/rpc/" + function) else { return nil }
    var r = URLRequest(url: url, timeoutInterval: 12)
    r.httpMethod = "POST"
    r.setValue("application/json", forHTTPHeaderField: "Content-Type")
    r.setValue(text("key"), forHTTPHeaderField: "apikey")
    r.httpBody = try? JSONSerialization.data(withJSONObject: body)
    return r
  }
  /// Looks for a newer page. With no connection, the last page stays.
  static func refresh() async -> PadData? {
    let token = text("token")
    guard !token.isEmpty, let r = request("widget_snapshot", ["p_token": token]),
          let (data, response) = try? await URLSession.shared.data(for: r),
          (response as? HTTPURLResponse)?.statusCode == 200,
          token == text("token") // another pad may have been opened meanwhile
    else { return pad }
    if String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) == "null" {
      store?.set("", forKey: "pad") // the pad was closed
      return nil
    }
    guard let fresh = read(data) else { return pad }
    store?.set(String(data: data, encoding: .utf8), forKey: "pad")
    return fresh
  }
  static func send(pushToken: Data) async {
    let hex = pushToken.map { String(format: "%02x", $0) }.joined()
    guard !text("token").isEmpty, let r = request("set_widget_push", ["p_token": text("token"), "p_push": hex]) else { return }
    _ = try? await URLSession.shared.data(for: r)
  }
}
