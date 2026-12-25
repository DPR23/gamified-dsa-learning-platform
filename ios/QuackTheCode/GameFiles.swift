import Foundation
import WebKit

/// Hands the game's own files to the web view under quack://game/. Everything, the C++ compiler included,
/// is in the app bundle: nothing is ever downloaded.
final class GameFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "quack"
    static let home = URL(string: "quack://game/index.html")!

    private let root = Bundle.main.bundleURL.appendingPathComponent("www", isDirectory: true).standardizedFileURL

    private static let types = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8",
        "json": "application/json", "txt": "text/plain; charset=utf-8", "png": "image/png", "woff2": "font/woff2",
        "wasm": "application/wasm",
    ]

    /// The page may load the game's own files and nothing else. The C++ runner needs WebAssembly and blob workers.
    private static let policy = [
        "default-src 'none'",
        "script-src quack://game blob: 'unsafe-inline' 'wasm-unsafe-eval'",
        "worker-src blob:",
        "style-src quack://game 'unsafe-inline'",
        "img-src quack://game data: blob:",
        "font-src quack://game",
        "connect-src quack://game blob: data:",
        "form-action 'none'",
        "base-uri 'none'",
    ].joined(separator: "; ")

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "game" else {
            task.didFailWithError(URLError(.unsupportedURL))
            return
        }
        let path = url.path.isEmpty || url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            answer(task, url: url, status: 404, type: "text/plain", data: Data())
            return
        }
        answer(task, url: url, status: 200, type: Self.types[file.pathExtension] ?? "application/octet-stream", data: data)
    }

    /// Every answer is given at once, inside `start`, so there is nothing left to stop.
    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}

    private func answer(_ task: any WKURLSchemeTask, url: URL, status: Int, type: String, data: Data) {
        let headers = [
            "Content-Type": type, "Content-Length": String(data.count), "Cache-Control": "no-store",
            "Content-Security-Policy": Self.policy,
        ]
        task.didReceive(HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }
}
