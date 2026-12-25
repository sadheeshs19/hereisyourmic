import Foundation

/// The same shape as toWidget() in src/lib/rules.ts.
struct PadData: Codable {
  struct Line: Codable, Hashable { var t: String; var c: Bool; var d: Bool; var m: Bool }
  struct Stroke: Codable { var c: String; var w: Double; var p: [Double] }
  struct Art: Codable { var k: String; var strokes: [Stroke]?; var thumb: String? }
  struct Game: Codable { var k: String; var game: String }

  var rev: Int?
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

  /// Apple's reader does not accept decimals here, so they are cut off.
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

  /// The partner's iPhone leaves the latest page in one Firestore document, at a long secret address.
  private struct Document: Decodable {
    struct Fields: Decodable { var json: Text }
    struct Text: Decodable { var stringValue: String }
    var fields: Fields
  }
  private static var address: URL? {
    let token = text("token")
    guard !text("api").isEmpty, !token.isEmpty, var parts = URLComponents(string: text("api") + "/widgets/" + token) else { return nil }
    parts.queryItems = [URLQueryItem(name: "key", value: text("key")), URLQueryItem(name: "mask.fieldPaths", value: "json")]
    return parts.url
  }
  /// Looks for a newer page. With no connection, the last page stays.
  static func refresh() async -> PadData? {
    let token = text("token")
    guard let address else { return pad }
    // The Home and Lock Screen widgets often ask at the same moment. Looking once is enough for both.
    let now = Date.now.timeIntervalSince1970
    if text("looked") == token, let last = store?.double(forKey: "lookedAt"), now - last < 20, now >= last { return pad }
    let request = URLRequest(url: address, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
    guard let (data, response) = try? await URLSession.shared.data(for: request),
          let status = (response as? HTTPURLResponse)?.statusCode,
          token == text("token") // another pad may have been opened meanwhile
    else { return pad }
    if status == 404 {
      store?.set("", forKey: "pad") // the pad was closed
      return nil
    }
    guard status == 200 else { return pad }
    store?.set(token, forKey: "looked")
    store?.set(now, forKey: "lookedAt")
    guard let json = try? JSONDecoder().decode(Document.self, from: data).fields.json.stringValue,
          let fresh = read(Data(json.utf8)), fresh.rev ?? 0 > pad?.rev ?? 0 // what this iPhone saved itself can be newer
    else { return pad }
    store?.set(json, forKey: "pad")
    return fresh
  }
}
