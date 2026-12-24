// Only for the widget check on GitHub: draws the real widget views in a plain app so they can be photographed.
import SwiftUI
import WidgetKit

@main
struct Harness: App {
  var body: some Scene { WindowGroup { Shelf().ignoresSafeArea() } }
}
struct Shelf: View {
  private var state: String { ProcessInfo.processInfo.environment["STATE"] ?? "rose" }
  private var pad: PadData? {
    if state == "empty" { return nil }
    var p = PadData(partner: "Robin", updatedAt: "2026-12-24T09:15:00.123456+00:00", by: "Robin")
    p.updatedAt = ISO8601DateFormatter().string(from: Date.now.addingTimeInterval(-1500))
    p.since = "2025-11-08"
    p.lines = [.init(t: "Oat milk, lemons, good bread", c: true, d: false, m: false), .init(t: "Book the train for Saturday", c: true, d: true, m: true), .init(t: "Found our old concert tickets in my coat. Keeping them forever.", c: false, d: false, m: false), .init(t: "Morning you", c: false, d: false, m: true)]
    p.art = .init(k: "doodle", strokes: [
      .init(c: "#0F5E73", w: 14, p: [250, 520, 250, 800, 750, 800, 750, 520]), .init(c: "#A3174F", w: 14, p: [200, 540, 500, 260, 800, 540]),
      .init(c: "#0F5E73", w: 12, p: [450, 800, 450, 640, 550, 640, 550, 800]), .init(c: "#E08A00", w: 60, p: [180, 180])], thumb: nil)
    switch state {
    case "fig": p.theme = "fig"; p.font = "fountain"; p.paper = "grid"; p.line = .init(k: "turn", game: "ttt")
    case "one": p.theme = "hydrangea"; p.font = "typed"; p.paper = "dots"; p.art = nil; p.lines = [p.lines[2]]; p.line = .init(k: "answered", game: "daily")
    case "art": p.theme = "pistachio"; p.lines = []; p.line = .init(k: "waiting", game: "drawing")
    default: break
    }
    return p
  }
  private func box(_ f: WidgetFamily, _ w: CGFloat, _ h: CGFloat) -> some View {
    PadView(entry: PadEntry(date: .now, pad: pad, demo: state == "fig"), family: f).frame(width: w, height: h).clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
  }
  private func lock(_ f: WidgetFamily, _ s: String, _ w: CGFloat) -> some View {
    LockView(entry: PadEntry(date: .now, pad: pad, lock: s), family: f).frame(width: w, height: 72).foregroundStyle(.white)
  }
  var body: some View {
    VStack(spacing: 14) {
      HStack(spacing: 10) { lock(.accessoryRectangular, "note", 160); lock(.accessoryCircular, "days", 72); lock(.accessoryCircular, "game", 72) }
      HStack(spacing: 10) { lock(.accessoryRectangular, "game", 160); lock(.accessoryRectangular, "days", 160) }
      HStack(spacing: 14) { box(.systemSmall, 158, 158); Spacer() }.frame(width: 338)
      box(.systemMedium, 338, 158)
      box(.systemLarge, 338, 354)
    }
    .scaleEffect(0.72).frame(maxWidth: .infinity, maxHeight: .infinity).background(Color(red: 0.27, green: 0.33, blue: 0.5))
  }
}
