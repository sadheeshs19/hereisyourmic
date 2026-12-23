import SwiftUI
import UIKit

final class KeyboardViewController: UIInputViewController {
  private let model = KeyboardModel()

  override func viewDidLoad() {
    super.viewDidLoad()
    model.host = self
    let hosting = UIHostingController(rootView: KeyboardView(model: model))
    hosting.view.backgroundColor = .clear
    hosting.view.translatesAutoresizingMaskIntoConstraints = false
    addChild(hosting)
    view.addSubview(hosting.view)
    let height = view.heightAnchor.constraint(equalToConstant: KeyboardView.height)
    height.priority = UILayoutPriority(999)
    NSLayoutConstraint.activate([
      hosting.view.topAnchor.constraint(equalTo: view.topAnchor),
      hosting.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
      hosting.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
      hosting.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      height,
    ])
    hosting.didMove(toParent: self)
  }

  override func viewWillAppear(_ animated: Bool) {
    super.viewWillAppear(animated)
    model.appeared()
  }

  override func viewWillLayoutSubviews() {
    super.viewWillLayoutSubviews()
    let needed = needsInputModeSwitchKey
    if model.showGlobe != needed { model.showGlobe = needed }
  }

  override func textDidChange(_ textInput: UITextInput?) {
    super.textDidChange(textInput)
    model.fieldChanged()
  }
}
