// Only used by the keyboard check on GitHub: shows the keyboard in a plain app so it can be photographed.
import SwiftUI
import UIKit

@main
struct Harness: App {
  @StateObject private var model = Harness.make()
  var body: some Scene {
    WindowGroup {
      VStack(spacing: 0) {
        Color(white: 0.96)
        KeyboardView(model: model).frame(height: KeyboardView.height)
        Color.black.opacity(0.08).frame(height: 40)
      }.ignoresSafeArea()
    }
  }

  @MainActor static func make() -> KeyboardModel {
    let m = KeyboardModel()
    let state = ProcessInfo.processInfo.environment["STATE"] ?? "start"
    m.fullAccess = state != "noaccess"
    m.settings.consent = true
    m.screenshotState = .found
    let r = UIGraphicsImageRenderer(size: CGSize(width: 160, height: 346))
    m.screenshot = r.image { c in
      UIColor.white.setFill(); c.fill(CGRect(x: 0, y: 0, width: 160, height: 346))
      UIColor.systemGray4.setFill(); UIBezierPath(roundedRect: CGRect(x: 10, y: 90, width: 100, height: 40), cornerRadius: 14).fill()
      UIColor.systemTeal.setFill(); UIBezierPath(roundedRect: CGRect(x: 50, y: 145, width: 100, height: 60), cornerRadius: 14).fill()
    }
    switch state {
    case "empty": m.screenshotState = .none; m.screenshot = nil
    case "results": m.phase = .ready(Samples.advice(.reply)); m.usedText = Samples.advice(.reply).replies[0].text
    case "polish": m.goal = .polish; m.draft = "hey sorry i went quiet, how was ur week"
    case "letters": m.typing = true
    default: break
    }
    return m
  }
}
