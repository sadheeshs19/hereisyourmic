import UserNotifications
import WidgetKit

/// Runs for a moment when an alert arrives, and asks iOS to refresh the widget. The alert itself is not changed.
final class NotificationService: UNNotificationServiceExtension {
  private var done: ((UNNotificationContent) -> Void)?
  private var content: UNNotificationContent?

  override func didReceive(_ request: UNNotificationRequest, withContentHandler handler: @escaping (UNNotificationContent) -> Void) {
    done = handler
    content = request.content
    WidgetCenter.shared.reloadAllTimelines()
    finish()
  }
  override func serviceExtensionTimeWillExpire() { finish() }
  private func finish() {
    if let content { done?(content) }
    done = nil
  }
}
