import CoreText
import SwiftUI

extension Color {
  init(hex: String) {
    let v = UInt32(hex.dropFirst(), radix: 16) ?? 0
    self.init(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
  }
}

/// The same colours as src/lib/theme.ts.
struct Look {
  let desk, text, accent, onAccent, paper, ink, rule, mine, theirs: Color
  let dark: Bool
  private init(_ c: [String], dark: Bool = false) {
    let x = c.map { Color(hex: $0) }
    (desk, text, accent, onAccent, paper, ink, rule, mine, theirs) = (x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7], x[8])
    self.dark = dark
  }
  static func of(_ id: String) -> Look {
    switch id {
    case "fig": return Look(["#2A1430", "#FBE6F0", "#F07BA9", "#2A1430", "#3D2246", "#FBE6F0", "#553360", "#FF9CC0", "#8ED9E6"], dark: true)
    case "hydrangea": return Look(["#CCD6F7", "#1E2154", "#4A3FB0", "#FFFFFF", "#FFFFFF", "#1E2154", "#DDE3F9", "#4A3FB0", "#B0326B"])
    case "marmalade": return Look(["#FFCF94", "#4A2205", "#A83A08", "#FFFFFF", "#FFFFFF", "#4A2205", "#FBE4C9", "#B5400C", "#1D5F4E"])
    case "pistachio": return Look(["#D3E4B8", "#1F3215", "#3A671C", "#FFFFFF", "#FFFFFF", "#1F3215", "#E2EDD1", "#3A671C", "#8A2C6B"])
    default: return Look(["#F6CCD6", "#45102B", "#A3174F", "#FFFFFF", "#FFFFFF", "#45102B", "#F6DCE3", "#A3174F", "#0F5E73"])
    }
  }
}

enum Hand {
  private static let loaded: Void = {
    let files = [nil, "assets"].flatMap { Bundle.main.urls(forResourcesWithExtension: "ttf", subdirectory: $0) ?? [] }
    for url in files {
      CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }
  }()
  static func font(_ id: String, _ size: CGFloat) -> Font {
    _ = loaded
    switch id {
    case "fountain": return .custom("Kalam-Regular", size: size * 0.86)
    case "typed": return .custom("CutiveMono-Regular", size: size * 0.78)
    case "neat": return .custom("Gabarito-Medium", size: size * 0.86)
    default: return .custom("Gaegu-Bold", size: size)
    }
  }
}
