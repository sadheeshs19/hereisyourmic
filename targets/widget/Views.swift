import SwiftUI
import UIKit
import WidgetKit

struct PadEntry: TimelineEntry {
  var date: Date
  var pad: PadData?
  var demo = false
  var lock = "note"
}

/// A clock time rather than "5 minutes ago", so it stays true however long iOS waits to redraw.
func stamp(_ d: Date) -> String {
  Calendar.current.isDateInToday(d) ? d.formatted(date: .omitted, time: .shortened) : d.formatted(.dateTime.weekday(.abbreviated).day().month(.abbreviated))
}

struct Doodle: View {
  let strokes: [PadData.Stroke]
  let dark: Bool
  var body: some View {
    Canvas { ctx, size in
      let k = min(size.width, size.height) / 1000
      let shift = CGPoint(x: (size.width - 1000 * k) / 2, y: (size.height - 1000 * k) / 2)
      for s in strokes where s.p.count >= 2 {
        var path = Path()
        for i in stride(from: 0, to: s.p.count - 1, by: 2) {
          let pt = CGPoint(x: s.p[i] * k + shift.x, y: s.p[i + 1] * k + shift.y)
          if i == 0 { path.move(to: pt); if s.p.count == 2 { path.addLine(to: CGPoint(x: pt.x + 0.5, y: pt.y)) } } else { path.addLine(to: pt) }
        }
        let light = ["#45102B": "#FBE6F0", "#0F5E73": "#8ED9E6", "#A3174F": "#FF9CC0"]
        let hex = dark ? light[s.c.uppercased()] ?? s.c : s.c
        ctx.stroke(path, with: .color(Color(hex: hex)), style: StrokeStyle(lineWidth: max(1.2, s.w * k), lineCap: .round, lineJoin: .round))
      }
    }
    .accessibilityLabel("Doodle")
  }
}

struct ArtView: View {
  let art: PadData.Art
  let dark: Bool
  var body: some View {
    if art.k == "photo", let t = art.thumb, let d = Data(base64Encoded: t), let img = UIImage(data: d) {
      Image(uiImage: img).resizable().scaledToFill().accessibilityLabel("Photo")
    } else if let s = art.strokes {
      Doodle(strokes: s, dark: dark)
    }
  }
}

private struct Rules: View {
  let paper: String
  let color: Color
  let row: CGFloat
  var body: some View {
    Canvas { ctx, size in
      guard paper != "plain" else { return }
      for y in stride(from: row, through: size.height, by: row) {
        var p = Path(); p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: size.width, y: y))
        ctx.stroke(p, with: .color(color), style: paper == "dots" ? StrokeStyle(lineWidth: 3, lineCap: .round, dash: [0, row * 0.6]) : StrokeStyle(lineWidth: 1))
      }
      if paper == "grid" {
        for x in stride(from: row, through: size.width, by: row) {
          var p = Path(); p.move(to: CGPoint(x: x, y: 0)); p.addLine(to: CGPoint(x: x, y: size.height))
          ctx.stroke(p, with: .color(color), lineWidth: 1)
        }
      }
    }
  }
}

/// Home Screen: small, medium and large.
struct PadView: View {
  let entry: PadEntry
  let family: WidgetFamily
  private var pad: PadData { entry.pad ?? PadData() }
  private var look: Look { Look.of(pad.theme) }
  private var small: Bool { family == .systemSmall }
  private var row: CGFloat { small ? 23 : 25 }
  private var size: CGFloat { small ? 18.5 : 20 }
  private var rows: Int { family == .systemLarge ? (pad.art == nil ? 10 : 3) : 4 }

  var body: some View {
    VStack(spacing: 0) {
      header
      if entry.pad == nil { empty } else { page }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    .background(look.paper)
  }

  private var header: some View {
    HStack(spacing: 5) {
      Text(entry.demo ? "Demo" : pad.partner ?? "TwoPad").font(.system(size: 12.5, weight: .bold, design: .rounded)).lineLimit(1).layoutPriority(1)
      Spacer(minLength: 2)
      if let d = pad.days(on: entry.date), !small { Text("Day \(d)").font(.system(size: 12, weight: .semibold, design: .rounded)) }
      if pad.myMove { Circle().fill(look.onAccent).frame(width: 8, height: 8).accessibilityLabel("Your turn") }
    }
    .foregroundStyle(look.onAccent)
    .padding(.horizontal, 14)
    .frame(height: small ? 27 : 30)
    .background(look.accent)
  }

  private var empty: some View {
    Text("Open TwoPad to start a pad together.").font(Hand.font("hand", size)).foregroundStyle(look.ink)
      .multilineTextAlignment(.center).padding(12).frame(maxWidth: .infinity, maxHeight: .infinity)
  }

  @ViewBuilder private var page: some View {
    let hasLines = !pad.lines.isEmpty
    Group {
      if let art = pad.art, small {
        // The small widget shows whichever is there; a drawing wins only when nothing is written.
        if hasLines { written } else { ArtView(art: art, dark: look.dark).frame(maxWidth: .infinity, maxHeight: .infinity).clipped() }
      } else if let art = pad.art, family == .systemMedium {
        HStack(spacing: 0) {
          if hasLines { written }
          ArtView(art: art, dark: look.dark).frame(maxWidth: hasLines ? 112 : .infinity, maxHeight: .infinity).clipped()
        }
      } else if let art = pad.art {
        VStack(spacing: 0) {
          if hasLines { written.frame(height: row * CGFloat(min(rows, pad.lines.count)) + 6) }
          ArtView(art: art, dark: look.dark).frame(maxWidth: .infinity, maxHeight: .infinity).clipped()
        }
      } else { written }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    footer
  }

  private var written: some View {
    ZStack(alignment: .topLeading) {
      Rules(paper: pad.paper, color: look.rule, row: row)
      if pad.lines.isEmpty {
        Text("A clean page").font(Hand.font(pad.font, size)).foregroundStyle(look.ink.opacity(0.75)).frame(height: row).padding(.horizontal, 14)
      }
      VStack(alignment: .leading, spacing: 0) {
        // A single note may use the whole space; several notes get a line each.
        let one = pad.lines.count == 1
        ForEach(Array(pad.lines.prefix(rows).enumerated()), id: \.offset) { _, l in
          HStack(alignment: .firstTextBaseline, spacing: 6) {
            if l.c { Image(systemName: l.d ? "checkmark.square" : "square").font(.system(size: size * 0.7, weight: .semibold)) }
            Text(l.t).strikethrough(l.d).font(Hand.font(pad.font, size)).lineLimit(one ? rows : 1)
          }
          .foregroundStyle(l.m ? look.mine : look.theirs)
          .opacity(l.d ? 0.6 : 1)
          .frame(minHeight: row)
        }
      }
      .padding(.horizontal, 14)
    }
  }

  private var footer: some View {
    HStack(spacing: 4) {
      if let g = pad.gameText, pad.myMove || (!small && pad.lines.isEmpty) {
        Text(g).fontWeight(.bold)
      } else if let by = pad.by, let u = pad.updated {
        Text("\(by), \(stamp(u))")
      } else { Text(pad.partner == nil ? "Waiting for your partner" : "Tap to write") }
      Spacer(minLength: 0)
    }
    .font(.system(size: 11.5, weight: .medium, design: .rounded))
    .lineLimit(1).minimumScaleFactor(0.8)
    .foregroundStyle(look.ink)
    .padding(.horizontal, 14).padding(.bottom, 9).padding(.top, 3)
  }
}

/// Lock Screen: beside, above or below the clock.
struct LockView: View {
  let entry: PadEntry
  let family: WidgetFamily
  private var pad: PadData? { entry.pad }
  private var days: Int? { pad?.days(on: entry.date) }
  private var note: String { pad?.lines.first?.t ?? (pad?.art != nil ? "Something new to look at" : "A clean page") }
  private var game: String { pad?.gameText ?? "No games waiting" }

  private var headline: String {
    switch entry.lock {
    case "days": return days.map { "Day \($0) together" } ?? "Set your day one in TwoPad"
    case "game": return game
    default: return note
    }
  }
  var body: some View {
    if pad == nil {
      if family == .accessoryCircular { Image(systemName: "note.text").font(.title2) } else { Text("Open TwoPad to start") }
    } else if family == .accessoryInline {
      Text(headline)
    } else if family == .accessoryCircular {
      ZStack {
        AccessoryWidgetBackground()
        VStack(spacing: 0) {
          if entry.lock == "days", let days {
            Text("\(days)").font(.system(size: 19, weight: .bold, design: .rounded)).minimumScaleFactor(0.5).lineLimit(1)
            Text("days").font(.system(size: 10, weight: .semibold, design: .rounded))
          } else if entry.lock == "game" {
            Image(systemName: pad?.myMove == true ? "exclamationmark.bubble.fill" : "hourglass").font(.title3)
            Text(pad?.myMove == true ? "Your go" : "Later").font(.system(size: 9, weight: .semibold, design: .rounded))
          } else {
            Image(systemName: "note.text").font(.title3)
            Text("\(pad?.lines.count ?? 0)").font(.system(size: 13, weight: .bold, design: .rounded))
          }
        }.padding(4)
      }
      .accessibilityElement(children: .ignore).accessibilityLabel(headline)
    } else {
      VStack(alignment: .leading, spacing: 1) {
        Text(pad?.partner.map { "You & \($0)" } ?? "TwoPad").font(.system(size: 12, weight: .bold, design: .rounded)).lineLimit(1)
        Text(headline).font(.system(size: 15, weight: .semibold, design: .rounded)).lineLimit(entry.lock == "note" ? 1 : 2).minimumScaleFactor(0.8)
        if entry.lock == "note", let u = pad?.updated { Text(stamp(u)).font(.system(size: 12, design: .rounded)).lineLimit(1) }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }
}
