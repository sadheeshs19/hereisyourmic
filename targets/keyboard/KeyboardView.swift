import SwiftUI
import UIKit

private extension Color {
  init(light: UInt32, dark: UInt32) {
    self.init(uiColor: UIColor { t in
      let v = t.userInterfaceStyle == .dark ? dark : light
      return UIColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
    })
  }
}

private enum Tint {
  static let bg = Color(light: 0xE3EBEE, dark: 0x10232B)
  static let card = Color(light: 0xFFFFFF, dark: 0x1E3641)
  static let ink = Color(light: 0x15303A, dark: 0xF1F6F7)
  static let dim = Color(light: 0x4F6973, dark: 0xA9BEC6)
  static let key = Color(light: 0xCAD7DC, dark: 0x2B4652)
  static let gold = Color(light: 0xFFC24B, dark: 0xFFC24B)
  static let onGold = Color(light: 0x15303A, dark: 0x15303A)
}

struct KeyboardView: View {
  static let height: CGFloat = 296
  @ObservedObject var model: KeyboardModel

  var body: some View {
    VStack(spacing: 8) {
      if model.typing { LetterKeys(model: model) } else { helper; bottomRow }
    }
    .padding(.horizontal, 6)
    .padding(.vertical, 8)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(Tint.bg)
    .dynamicTypeSize(...DynamicTypeSize.xLarge)
  }

  @ViewBuilder private var helper: some View {
    if !model.fullAccess {
      Notice(title: "Turn on Full Access to get replies",
             text: "Settings > General > Keyboard > Keyboards > Softsend > Allow Full Access. You can still type with the ABC key.")
    } else if !model.settings.consent {
      Notice(title: "Finish setup in the Softsend app",
             text: "Open Softsend once to choose how your replies should sound. You can still type with the ABC key.")
    } else {
      switch model.phase {
      case .start: start
      case .thinking:
        VStack(spacing: 12) {
          ProgressView().tint(Tint.ink)
          Text("Reading the chat").font(.subheadline.weight(.medium)).foregroundStyle(Tint.dim)
          Button("Cancel") { model.startOver() }.font(.subheadline.weight(.semibold)).foregroundStyle(Tint.ink)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
      case .ready(let advice): results(advice)
      case .failed(let message):
        VStack(spacing: 14) {
          Text(message).font(.subheadline).foregroundStyle(Tint.ink).multilineTextAlignment(.center)
          Button { model.startOver() } label: {
            Text("Go back").font(.subheadline.weight(.bold)).foregroundStyle(Tint.onGold)
              .padding(.horizontal, 22).frame(height: 44).background(Tint.gold, in: Capsule())
          }
        }
        .padding(.horizontal, 24)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
      }
    }
  }

  private var start: some View {
    VStack(spacing: 10) {
      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: 6) {
          ForEach(Goal.allCases) { g in
            Button { model.goal = g } label: {
              Text(g.title)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(model.goal == g ? Tint.bg : Tint.ink)
                .padding(.horizontal, 14).frame(height: 38)
                .background(model.goal == g ? Tint.ink : Tint.card, in: Capsule())
            }
            .accessibilityAddTraits(model.goal == g ? .isSelected : [])
          }
        }
        .padding(.horizontal, 4)
      }
      if model.goal == .polish { draftCard } else { sources }
    }
    .frame(maxHeight: .infinity)
  }

  private var sources: some View {
    HStack(spacing: 8) {
      Button { model.screenshotState == .found ? model.helpWithScreenshot() : model.refreshScreenshot() } label: {
        HStack(spacing: 12) {
          if let shot = model.screenshot {
            Image(uiImage: shot).resizable().scaledToFill().frame(width: 58, height: 112).clipShape(RoundedRectangle(cornerRadius: 8))
          }
          VStack(alignment: .leading, spacing: 4) {
            Text(screenshotTitle).font(.headline)
            Text(screenshotHint).font(.footnote).opacity(0.8)
          }
          .multilineTextAlignment(.leading)
          Spacer(minLength: 0)
        }
        .foregroundStyle(model.screenshotState == .found ? Tint.onGold : Tint.ink)
        .padding(12)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(model.screenshotState == .found ? Tint.gold : Tint.card, in: RoundedRectangle(cornerRadius: 16))
      }
      Button { model.helpWithCopied() } label: {
        VStack(alignment: .leading, spacing: 4) {
          Text("Use copied").font(.headline)
          Text("A message or screenshot").font(.footnote).opacity(0.8)
        }
        .multilineTextAlignment(.leading)
        .foregroundStyle(Tint.ink)
        .padding(12)
        .frame(width: 118).frame(maxHeight: .infinity)
        .background(Tint.card, in: RoundedRectangle(cornerRadius: 16))
      }
    }
  }

  private var screenshotTitle: String {
    switch model.screenshotState {
    case .found: return "Help with this chat"
    case .none: return "Screenshot the chat"
    case .noAccess: return "Allow photos"
    }
  }
  private var screenshotHint: String {
    switch model.screenshotState {
    case .found: return "Reads only this screenshot"
    case .none: return "Then tap here to load it"
    case .noAccess: return "Open Softsend to turn it on, or use a copied message"
    }
  }

  private var draftCard: some View {
    let empty = model.draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    return Button { model.helpWithDraft() } label: {
      VStack(alignment: .leading, spacing: 6) {
        Text(empty ? "Type a rough message first" : "Make this sound better").font(.headline)
        Text(empty ? "Use the ABC key, then come back here" : model.draft).font(.subheadline).lineLimit(3).opacity(0.85)
      }
      .multilineTextAlignment(.leading)
      .foregroundStyle(empty ? Tint.ink : Tint.onGold)
      .padding(14)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      .background(empty ? Tint.card : Tint.gold, in: RoundedRectangle(cornerRadius: 16))
    }
  }

  private func results(_ advice: Advice) -> some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 8) {
        HStack(alignment: .top, spacing: 8) {
          Text((model.demo ? "Sample only. " : "") + advice.read).font(.footnote).foregroundStyle(Tint.dim)
          Spacer(minLength: 0)
          Button { model.startOver() } label: {
            Text("Start over").font(.footnote.weight(.bold)).foregroundStyle(Tint.ink).frame(minHeight: 30)
          }
        }
        .padding(.horizontal, 6)
        ForEach(advice.replies) { r in
          let used = model.usedText == r.text
          Button { model.use(r) } label: {
            VStack(alignment: .leading, spacing: 3) {
              Text(used ? "In your message box" : r.label).font(.caption.weight(.bold)).opacity(0.75)
              Text(r.text).font(.subheadline.weight(.medium)).fixedSize(horizontal: false, vertical: true)
            }
            .multilineTextAlignment(.leading)
            .foregroundStyle(used ? Tint.onGold : Tint.ink)
            .padding(.horizontal, 14).padding(.vertical, 10)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(used ? Tint.gold : Tint.card, in: RoundedRectangle(cornerRadius: 16))
          }
          .accessibilityHint("Puts this in the message box. It won't be sent.")
        }
      }
    }
  }

  private var bottomRow: some View {
    HStack(spacing: 6) {
      if model.showGlobe { Key(symbol: "globe", label: "Next keyboard", width: 44) { model.nextKeyboard() } }
      Key(text: "ABC", label: "Letters", width: 56) { model.typing = true }
      Key(text: "space", label: "Space", light: true) { model.space() }
      DeleteKey(model: model, width: 56)
    }
    .frame(height: 44)
  }
}

private struct Notice: View {
  let title: String
  let text: String
  var body: some View {
    VStack(spacing: 8) {
      Text(title).font(.headline).foregroundStyle(Tint.ink)
      Text(text).font(.subheadline).foregroundStyle(Tint.dim)
    }
    .multilineTextAlignment(.center)
    .padding(.horizontal, 24)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
  }
}

private struct Key: View {
  var text: String?
  var symbol: String?
  let label: String
  var width: CGFloat?
  var light = false
  let action: () -> Void

  init(text: String? = nil, symbol: String? = nil, label: String, width: CGFloat? = nil, light: Bool = false, action: @escaping () -> Void) {
    self.text = text
    self.symbol = symbol
    self.label = label
    self.width = width
    self.light = light
    self.action = action
  }

  var body: some View {
    Button(action: action) {
      Group {
        if let symbol { Image(systemName: symbol).font(.system(size: 18)) } else { Text(text ?? "").font(.system(size: (text ?? "").count == 1 ? 23 : 15)) }
      }
      .foregroundStyle(Tint.ink)
      .frame(maxWidth: width ?? .infinity, maxHeight: .infinity)
      .background(light ? Tint.card : Tint.key, in: RoundedRectangle(cornerRadius: 7))
    }
    .buttonStyle(KeyPress())
    .accessibilityLabel(label)
  }
}

private struct KeyPress: ButtonStyle {
  func makeBody(configuration: Configuration) -> some View {
    configuration.label.opacity(configuration.isPressed ? 0.5 : 1)
  }
}

/// Tap deletes a letter; holding deletes word by word.
private struct DeleteKey: View {
  let model: KeyboardModel
  let width: CGFloat
  @State private var repeating: Task<Void, Never>?

  var body: some View {
    Image(systemName: "delete.left").font(.system(size: 18))
      .foregroundStyle(Tint.ink)
      .frame(width: width).frame(maxHeight: .infinity)
      .background(Tint.key, in: RoundedRectangle(cornerRadius: 7))
      .contentShape(Rectangle())
      .gesture(
        DragGesture(minimumDistance: 0)
          .onChanged { _ in
            guard repeating == nil else { return }
            model.delete()
            repeating = Task { @MainActor in
              try? await Task.sleep(nanoseconds: 450_000_000)
              while !Task.isCancelled {
                model.deleteWord()
                try? await Task.sleep(nanoseconds: 220_000_000)
              }
            }
          }
          .onEnded { _ in stop() }
      )
      .onDisappear { stop() }
      .accessibilityLabel("Delete")
      .accessibilityAddTraits(.isButton)
      .accessibilityAction { model.delete() }
  }

  private func stop() {
    repeating?.cancel()
    repeating = nil
  }
}

private struct LetterKeys: View {
  @ObservedObject var model: KeyboardModel

  private var rows: [[String]] {
    let raw = model.symbols
      ? ["1234567890", "-/:;()&@\"", ".,?!'+#%*"]
      : ["qwertyuiop", "asdfghjkl", "zxcvbnm"]
    return raw.map { $0.map(String.init) }
  }

  var body: some View {
    VStack(spacing: 9) {
      HStack {
        Button { model.typing = false } label: {
          Text("Help me reply").font(.subheadline.weight(.bold)).foregroundStyle(Tint.onGold)
            .padding(.horizontal, 16).frame(height: 36).background(Tint.gold, in: Capsule())
        }
        Spacer()
      }
      .padding(.horizontal, 2)
      row(rows[0])
      row(rows[1]).padding(.horizontal, model.symbols ? 0 : 16)
      HStack(spacing: 5) {
        if !model.symbols {
          Key(symbol: model.shifted ? "shift.fill" : "shift", label: "Shift", width: 42) { model.shifted.toggle() }
        }
        row(rows[2])
        DeleteKey(model: model, width: 42)
      }
      HStack(spacing: 6) {
        Key(text: model.symbols ? "ABC" : "123", label: model.symbols ? "Letters" : "Numbers", width: 50) { model.symbols.toggle() }
        if model.showGlobe { Key(symbol: "globe", label: "Next keyboard", width: 44) { model.nextKeyboard() } }
        Key(text: "space", label: "Space", light: true) { model.space() }
        Key(text: "return", label: "Return", width: 78) { model.newline() }
      }
    }
  }

  private func row(_ keys: [String]) -> some View {
    HStack(spacing: 5) {
      ForEach(keys, id: \.self) { k in
        Key(text: model.shifted && !model.symbols ? k.uppercased() : k, label: k, light: true) { model.type(k) }
      }
    }
  }
}
