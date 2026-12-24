import SwiftUI
import WidgetKit

struct Provider: TimelineProvider {
  private static let sample = PadEntry(date: .now, pad: PadData(partner: "Bo", updatedAt: nil, lines: [
    .init(t: "Dinner at ours tonight?", c: false, d: false, m: true), .init(t: "Yes! I'll bring dessert", c: false, d: false, m: false), .init(t: "Lemons", c: true, d: false, m: false),
  ]))
  func placeholder(in context: Context) -> PadEntry { Self.sample }
  func getSnapshot(in context: Context, completion: @escaping (PadEntry) -> Void) {
    let saved = Shared.pad
    completion(context.isPreview && saved == nil ? Self.sample : PadEntry(date: .now, pad: saved, demo: Shared.demo, lock: Shared.lock))
  }
  func getTimeline(in context: Context, completion: @escaping (Timeline<PadEntry>) -> Void) {
    Task {
      let pad = await Shared.refresh()
      let now = Date.now
      let make = { (d: Date) in PadEntry(date: d, pad: pad, demo: Shared.demo, lock: Shared.lock) }
      let midnight = Calendar.current.startOfDay(for: now).addingTimeInterval(86_400 + 60) // the day counter moves on
      // A request, not a promise: iOS decides when to ask again.
      completion(Timeline(entries: [make(now), make(midnight)], policy: .after(now.addingTimeInterval(30 * 60))))
    }
  }
}

private struct Backdrop: ViewModifier {
  let color: Color
  func body(content: Content) -> some View {
    if #available(iOS 17.0, *) { content.containerBackground(color, for: .widget) } else { content }
  }
}
struct PadHome: View {
  @Environment(\.widgetFamily) private var family
  let entry: PadEntry
  var body: some View {
    PadView(entry: entry, family: family).modifier(Backdrop(color: Look.of(entry.pad?.theme ?? "rose").paper)).widgetURL(URL(string: entry.pad?.myMove == true ? "twopad://main?tab=play" : "twopad://main?tab=pad"))
  }
}
struct PadLock: View {
  @Environment(\.widgetFamily) private var family
  let entry: PadEntry
  var body: some View {
    LockView(entry: entry, family: family).modifier(Backdrop(color: .clear)).widgetURL(URL(string: entry.lock == "game" ? "twopad://main?tab=play" : "twopad://main?tab=pad"))
  }
}

private func home() -> some WidgetConfiguration {
  StaticConfiguration(kind: "TwoPadHome", provider: Provider()) { PadHome(entry: $0) }
    .configurationDisplayName("Your pad").description("The latest from your shared notepad, and whose turn it is.")
    .supportedFamilies([.systemSmall, .systemMedium, .systemLarge]).contentMarginsDisabled()
}
private func lock() -> some WidgetConfiguration {
  StaticConfiguration(kind: "TwoPadLock", provider: Provider()) { PadLock(entry: $0) }
    .configurationDisplayName("Your pad").description("Choose what it shows in TwoPad, under Widgets.")
    .supportedFamilies([.accessoryRectangular, .accessoryCircular, .accessoryInline])
}
struct HomeWidget: Widget { var body: some WidgetConfiguration { home() } }
struct LockWidget: Widget { var body: some WidgetConfiguration { lock() } }
struct TwoPadBundle: WidgetBundle { var body: some Widget { HomeWidget(); LockWidget() } }

#if compiler(>=6.2)
/// iOS 26 and later: the server can ask Apple to refresh the widget, even with alerts turned off.
@available(iOS 26.0, *)
struct PadPush: WidgetPushHandler {
  func pushTokenDidChange(_ pushInfo: WidgetPushInfo, widgets: [WidgetInfo]) {
    let token = pushInfo.token
    Task { await Shared.send(pushToken: token) }
  }
}
@available(iOS 26.0, *)
struct HomeWidgetPush: Widget { var body: some WidgetConfiguration { home().pushHandler(PadPush.self) } }
@available(iOS 26.0, *)
struct LockWidgetPush: Widget { var body: some WidgetConfiguration { lock().pushHandler(PadPush.self) } }
@available(iOS 26.0, *)
struct TwoPadPushBundle: WidgetBundle { var body: some Widget { HomeWidgetPush(); LockWidgetPush() } }
#endif

#if !HARNESS
@main
enum Main {
  static func main() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) { TwoPadPushBundle.main(); return }
    #endif
    TwoPadBundle.main()
  }
}
#endif
