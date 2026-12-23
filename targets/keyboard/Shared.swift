import Foundation

/// Settings the Softsend app saves for the keyboard (see src/lib/store.tsx).
struct SharedSettings {
  static let group = "group.com.snowpark.softsend"

  var uid = ""
  var apiURL = ""
  var tone = "warm"
  var samples: [String] = []
  var consent = false

  static func load() -> SharedSettings {
    var s = SharedSettings()
    guard let d = UserDefaults(suiteName: group) else { return s }
    s.uid = d.string(forKey: "uid") ?? ""
    s.apiURL = d.string(forKey: "apiUrl") ?? ""
    s.tone = d.string(forKey: "tone") ?? "warm"
    s.samples = (d.string(forKey: "samples") ?? "").split(separator: "\n").map(String.init)
    s.consent = d.string(forKey: "consent") == "1"
    return s
  }
}

enum Goal: String, CaseIterable, Identifiable {
  case reply, meet, kindNo, polish
  var id: String { rawValue }
  var title: String {
    switch self {
    case .reply: return "Reply"
    case .meet: return "Ask to meet"
    case .kindNo: return "Say no kindly"
    case .polish: return "Fix my draft"
    }
  }
}

struct Suggestion: Decodable, Identifiable, Equatable {
  let label: String
  let text: String
  var id: String { label + text }
}

struct Advice: Decodable, Equatable {
  let read: String
  let replies: [Suggestion]
}

enum HelpInput {
  case image(Data)
  case text(String)
  case draft(String)
}

struct HelpError: Error {
  let message: String
}

struct SoftsendAPI {
  let settings: SharedSettings

  private struct Failure: Decodable { let message: String? }

  func advice(_ input: HelpInput, goal: Goal) async throws -> Advice {
    // Test builds with no server address show samples, and say so on screen.
    guard !settings.apiURL.isEmpty else {
      try await Task.sleep(nanoseconds: 700_000_000)
      return Samples.advice(goal)
    }
    guard let url = URL(string: settings.apiURL + "/api/reply") else { throw HelpError(message: "The server address is wrong.") }
    var body: [String: Any] = ["uid": settings.uid, "goal": goal.rawValue, "tone": settings.tone, "samples": settings.samples]
    switch input {
    case .image(let data): body["image"] = data.base64EncodedString()
    case .text(let t): body["text"] = t
    case .draft(let t): body["draft"] = t
    }
    var req = URLRequest(url: url, timeoutInterval: 40)
    req.httpMethod = "POST"
    req.setValue("application/json", forHTTPHeaderField: "Content-Type")
    req.httpBody = try JSONSerialization.data(withJSONObject: body)
    let data: Data
    let response: URLResponse
    do {
      (data, response) = try await URLSession.shared.data(for: req)
    } catch {
      if Task.isCancelled { throw CancellationError() }
      throw HelpError(message: "No connection. Check your internet and try again.")
    }
    if (response as? HTTPURLResponse)?.statusCode == 200, let a = try? JSONDecoder().decode(Advice.self, from: data) { return a }
    let message = (try? JSONDecoder().decode(Failure.self, from: data))?.message
    throw HelpError(message: message ?? "That didn't work. Try again in a moment.")
  }
}

enum Samples {
  static func advice(_ goal: Goal) -> Advice {
    switch goal {
    case .reply:
      return Advice(read: "They shared something about their weekend and asked about yours. That's a friendly sign.", replies: [
        Suggestion(label: "Easy", text: "That sounds like a good weekend! Mine was quiet, mostly a book and too much coffee."),
        Suggestion(label: "Curious", text: "Wait, you made the pasta from scratch? How did it turn out?"),
        Suggestion(label: "Playful", text: "I'm impressed. My cooking peaked at toast this weekend."),
      ])
    case .meet:
      return Advice(read: "The chat is relaxed, so a small, easy plan fits.", replies: [
        Suggestion(label: "Easy", text: "I'm enjoying this. Would you like to get a coffee sometime this week?"),
        Suggestion(label: "Specific", text: "There's a little bakery I like. Want to try it with me on Saturday?"),
        Suggestion(label: "No pressure", text: "If you'd ever like to talk in person, I'd be up for a walk. No rush."),
      ])
    case .kindNo:
      return Advice(read: "A short, clear answer is the kindest one.", replies: [
        Suggestion(label: "Clear", text: "Thank you for the chats. I don't feel a match, but I wish you well."),
        Suggestion(label: "Warm", text: "You seem really nice. I don't think we're right for each other, and I wanted to tell you honestly."),
        Suggestion(label: "Short", text: "I don't see this going further, but take care!"),
      ])
    case .polish:
      return Advice(read: "Your message was already fine. These are just a bit lighter.", replies: [
        Suggestion(label: "Closest to yours", text: "Hey, sorry I went quiet! How was your week?"),
        Suggestion(label: "Shorter", text: "Hey! How was your week?"),
        Suggestion(label: "Warmer", text: "Hey, I was thinking about what you said. How was your week?"),
      ])
    }
  }
}
