import Foundation

/// A second copy of the saved game, in the app's own folder. The web view's storage can be cleared by the system
/// when a device runs out of space; this file cannot, and it is part of the player's own device backup.
final class SaveFile {
    private let queue = DispatchQueue(label: "quack.save", qos: .utility)
    private let url: URL

    init() {
        let folder = URL.applicationSupportDirectory
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        url = folder.appendingPathComponent("save.json")
    }

    func read() -> String? {
        #if DEBUG
        if let save = ProcessInfo.processInfo.environment["QUACK_SAVE"] { return save }
        #endif
        return try? String(contentsOf: url, encoding: .utf8)
    }

    func write(_ text: String) {
        queue.async { [url] in try? Data(text.utf8).write(to: url, options: .atomic) }
    }
}
