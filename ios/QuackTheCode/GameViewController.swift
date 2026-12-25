import AVFoundation
import UIKit
import WebKit

/// The whole app: the game in a web view that can reach nothing but the app's own files, with the parts only an app
/// can do around it: taps you can feel, the share sheet, and a save that the system does not clear away.
final class GameViewController: UIViewController {
    private let save = SaveFile()
    private let strip = UIView() // behind the clock and the battery
    private var webView: WKWebView!
    private var lastStop = Date.distantPast // when iOS last stopped the page

    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)
    private let notice = UINotificationFeedbackGenerator()

    private static let sky = UIColor(named: "LaunchSky") ?? .systemTeal

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        overrideUserInterfaceStyle = .light // the river has one look
        view.backgroundColor = Self.sky
        strip.backgroundColor = Self.sky
        // The game's sounds mix with the player's own music and obey the silent switch.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameFiles(), forURLScheme: GameFiles.scheme)
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(Messages(self), name: "quack")
        setStartScript(in: config.userContentController)

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsLinkPreview = false
        webView.isOpaque = false
        webView.backgroundColor = Self.sky
        #if DEBUG
        webView.isInspectable = true
        #endif

        for v in [strip, webView!] {
            v.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(v)
        }
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            strip.topAnchor.constraint(equalTo: view.topAnchor),
            strip.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            strip.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            strip.bottomAnchor.constraint(equalTo: safe.topAnchor),
            webView.topAnchor.constraint(equalTo: safe.topAnchor),
            webView.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        blockTheNetwork { [weak self] in self?.open() }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        Task { await AgeCheck.runWhereTheLawAsks(in: self) }
    }

    private func open() {
        var url = GameFiles.home
        #if DEBUG
        if let place = ProcessInfo.processInfo.environment["QUACK_PLACE"], let there = URL(string: "#" + place, relativeTo: url) { url = there.absoluteURL }
        #endif
        webView.load(URLRequest(url: url))
    }

    /// The page's own rules already forbid it to load anything from elsewhere. This is the second lock.
    private func blockTheNetwork(then go: @escaping () -> Void) {
        // Two rules, because these filters know no "or": with a | in it the list does not compile.
        let rules = ["^https?:", "^wss?:"].map { #"{"trigger":{"url-filter":"\#($0)"},"action":{"type":"block"}}"# }
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "offline", encodedContentRuleList: "[\(rules.joined(separator: ","))]") { [weak self] list, error in
            assert(list != nil, "the second lock is open: \(String(describing: error))")
            if let list { self?.webView.configuration.userContentController.add(list) }
            go()
        }
    }

    /// Runs before the game: puts the saved game back if the web view has lost it or has an older one, and copies every
    /// save to the app.
    private func setStartScript(in controller: WKUserContentController) {
        controller.removeAllUserScripts()
        controller.addUserScript(WKUserScript(source: startScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }

    private func startScript() -> String {
        let kept = save.read().flatMap { try? String(data: JSONEncoder().encode($0), encoding: .utf8) } ?? "null"
        var force = "false"
        #if DEBUG
        if ProcessInfo.processInfo.environment["QUACK_SAVE"] != nil { force = "true" }
        #endif
        return """
        \(lastStop == .distantPast ? "" : "window.quackStopped = true;") // then the page does not start the compiler by itself
        (() => {
          const KEY = "quack-save-v1", kept = \(kept), set = Storage.prototype.setItem;
          // e is the time of the last reset or loaded save, t of the last change: the newer game wins. When both are the
          // same the app's copy wins, because it is on the disk at once and the web view writes its own a little later
          const age = (x) => { try { const j = JSON.parse(x); return [+j.e || 0, +j.t || 0]; } catch (e) { return [-1, -1]; } };
          try {
            if (\(force)) localStorage.removeItem(KEY);
            const [e, t] = age(kept || "x"), [e0, t0] = age(localStorage.getItem(KEY) || "x");
            if (kept && (e > e0 || (e === e0 && t >= t0))) set.call(localStorage, KEY, kept);
          } catch (e) {}
          Storage.prototype.setItem = function (k, v) {
            if (k === KEY && this === localStorage) window.webkit.messageHandlers.quack.postMessage({ save: String(v) });
            return set.call(this, k, v);
          };
        })();
        """
    }

    fileprivate func receive(_ message: [String: Any]) {
        if let text = message["save"] as? String {
            save.write(text)
            if UIApplication.shared.applicationState != .active { save.finish() } // iOS may stop the app right after this
        }
        if let kind = message["feel"] as? String { feel(kind) }
        if let text = message["share"] as? String { share(text) }
        if let look = message["top"] as? String { strip.backgroundColor = look == "sky" ? Self.sky : .white }
    }

    private func feel(_ kind: String) {
        switch kind {
        case "light": light.impactOccurred()
        case "medium": medium.impactOccurred()
        case "heavy": heavy.impactOccurred()
        case "success": notice.notificationOccurred(.success)
        case "error": notice.notificationOccurred(.error)
        default: break
        }
    }

    private func share(_ text: String) {
        let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view // iPad shows it as a bubble and needs a place for it
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        sheet.popoverPresentationController?.permittedArrowDirections = []
        present(sheet, animated: true)
    }
}

extension GameViewController: WKNavigationDelegate {
    /// The game's own pages stay here. A link that the player taps opens in the browser. Everything else is refused.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if url.scheme == GameFiles.scheme { return decisionHandler(.allow) }
        if ["https", "mailto"].contains(url.scheme), action.navigationType == .linkActivated { UIApplication.shared.open(url) }
        decisionHandler(.cancel)
    }

    /// iOS may stop the page when memory is short. The game picks up from its save, the one of now and not of the app's start.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // Twice within a minute: the open page needs more memory than there is, so the river opens instead of the same page
        // again. The same if iOS stopped the very first load, when there is nothing to reload yet.
        let again = lastStop.timeIntervalSinceNow > -60
        lastStop = Date()
        setStartScript(in: webView.configuration.userContentController)
        if again || webView.reload() == nil { open() }
    }
}

/// The web view holds on to its message handler, so it gets this one, which does not hold on to the screen.
private final class Messages: NSObject, WKScriptMessageHandler {
    private weak var screen: GameViewController?
    init(_ screen: GameViewController) { self.screen = screen }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let body = message.body as? [String: Any] else { return }
        screen?.receive(body)
    }
}
