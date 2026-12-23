import Photos
import SwiftUI
import UIKit

@MainActor
final class KeyboardModel: ObservableObject {
  enum Phase: Equatable {
    case start
    case thinking
    case ready(Advice)
    case failed(String)
  }
  enum ScreenshotState { case none, noAccess, found }

  weak var host: UIInputViewController?

  @Published var phase: Phase = .start
  @Published var goal: Goal = .reply
  @Published var typing = false
  @Published var showGlobe = true
  @Published var fullAccess = false
  @Published var settings = SharedSettings()
  @Published var screenshot: UIImage?
  @Published var screenshotState: ScreenshotState = .none
  @Published var draft = ""
  @Published var usedText: String?

  // Letter keys
  @Published var shifted = true
  @Published var symbols = false

  private var task: Task<Void, Never>?
  private var screenshotAsset: PHAsset?

  var demo: Bool { settings.apiURL.isEmpty }

  func appeared() {
    settings = SharedSettings.load()
    fullAccess = host?.hasFullAccess ?? false
    fieldChanged()
    refreshScreenshot()
  }

  func fieldChanged() {
    draft = host?.textDocumentProxy.documentContextBeforeInput ?? ""
    let t = draft
    shifted = t.isEmpty || t.hasSuffix(". ") || t.hasSuffix("? ") || t.hasSuffix("! ") || t.hasSuffix("\n")
  }

  // MARK: Screenshot

  /// Only looks at screenshots from the last 10 minutes, and only sends one after a tap.
  func refreshScreenshot() {
    screenshot = nil
    screenshotAsset = nil
    guard fullAccess, settings.consent else { return }
    let status = PHPhotoLibrary.authorizationStatus(for: .readWrite)
    guard status == .authorized || status == .limited else {
      screenshotState = .noAccess
      return
    }
    let options = PHFetchOptions()
    options.sortDescriptors = [NSSortDescriptor(key: "creationDate", ascending: false)]
    options.predicate = NSPredicate(
      format: "(mediaSubtypes & %d) != 0 AND creationDate > %@",
      PHAssetMediaSubtype.photoScreenshot.rawValue, Date().addingTimeInterval(-600) as NSDate)
    options.fetchLimit = 1
    guard let asset = PHAsset.fetchAssets(with: .image, options: options).firstObject else {
      screenshotState = .none
      return
    }
    screenshotAsset = asset
    screenshotState = .found
    Task { [weak self] in
      let thumb = await Self.load(asset, width: 160)
      guard let self, self.screenshotAsset?.localIdentifier == asset.localIdentifier else { return }
      self.screenshot = thumb
    }
  }

  private static func load(_ asset: PHAsset, width: CGFloat) async -> UIImage? {
    let ratio = CGFloat(asset.pixelHeight) / CGFloat(max(asset.pixelWidth, 1))
    let options = PHImageRequestOptions()
    options.deliveryMode = .highQualityFormat
    options.resizeMode = .exact
    options.isNetworkAccessAllowed = true
    return await withCheckedContinuation { done in
      PHImageManager.default().requestImage(
        for: asset, targetSize: CGSize(width: width, height: width * ratio), contentMode: .aspectFit, options: options
      ) { image, _ in done.resume(returning: image) }
    }
  }

  // MARK: Asking for help

  func helpWithScreenshot() {
    guard let asset = screenshotAsset else { return }
    run {
      guard let image = await Self.load(asset, width: 900), let data = image.jpegData(compressionQuality: 0.7) else {
        throw HelpError(message: "Couldn't open that screenshot. Try taking it again.")
      }
      return .image(data)
    }
  }

  func helpWithCopied() {
    let board = UIPasteboard.general
    if board.hasImages, let image = board.image {
      run {
        guard let data = Self.shrink(image).jpegData(compressionQuality: 0.7) else {
          throw HelpError(message: "Couldn't read the copied picture.")
        }
        return .image(data)
      }
    } else if let text = board.string?.trimmingCharacters(in: .whitespacesAndNewlines), !text.isEmpty {
      run { .text(String(text.prefix(3000))) }
    } else {
      phase = .failed("Nothing copied yet. Touch and hold their message, tap Copy, then come back here.")
    }
  }

  func helpWithDraft() {
    fieldChanged()
    let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !text.isEmpty else {
      phase = .failed("Type a rough message first, then tap here. It doesn't have to be good.")
      return
    }
    run { .draft(String(text.prefix(1000))) }
  }

  private static func shrink(_ image: UIImage) -> UIImage {
    let scale = min(1, 900 / max(image.size.width * image.scale, 1))
    let size = CGSize(width: image.size.width * image.scale * scale, height: image.size.height * image.scale * scale)
    let format = UIGraphicsImageRendererFormat()
    format.scale = 1
    return UIGraphicsImageRenderer(size: size, format: format).image { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
  }

  private func run(_ input: @escaping @MainActor () async throws -> HelpInput) {
    task?.cancel()
    usedText = nil
    phase = .thinking
    let api = SoftsendAPI(settings: settings)
    let goal = goal
    task = Task { [weak self] in
      do {
        let advice = try await api.advice(try await input(), goal: goal)
        if !Task.isCancelled { self?.phase = .ready(advice) }
      } catch is CancellationError {
      } catch {
        if !Task.isCancelled { self?.phase = .failed((error as? HelpError)?.message ?? "That didn't work. Try again.") }
      }
    }
  }

  func startOver() {
    task?.cancel()
    usedText = nil
    phase = .start
    refreshScreenshot()
  }

  /// Puts a reply in the message box. It replaces what is there, and never sends anything.
  func use(_ s: Suggestion) {
    guard let proxy = host?.textDocumentProxy else { return }
    if usedText != nil || goal == .polish {
      for _ in 0..<(proxy.documentContextBeforeInput?.count ?? 0) { proxy.deleteBackward() }
    }
    proxy.insertText(s.text)
    usedText = s.text
  }

  // MARK: Typing

  func type(_ s: String) {
    host?.textDocumentProxy.insertText(shifted && !symbols ? s.uppercased() : s)
    if shifted { shifted = false }
  }
  func space() { host?.textDocumentProxy.insertText(" ") }
  func newline() { host?.textDocumentProxy.insertText("\n") }
  func delete() { host?.textDocumentProxy.deleteBackward() }
  func deleteWord() {
    guard let before = host?.textDocumentProxy.documentContextBeforeInput, !before.isEmpty else { return }
    let trimmed = before.reversed().drop(while: { $0 == " " }).drop(while: { $0 != " " })
    for _ in 0..<(before.count - trimmed.count) { host?.textDocumentProxy.deleteBackward() }
  }
  func nextKeyboard() { host?.advanceToNextInputMode() }
}
