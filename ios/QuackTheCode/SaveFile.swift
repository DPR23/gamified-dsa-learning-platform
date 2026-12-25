import Foundation

/// A second copy of the saved game, in the app's own folder. The web view's storage can be cleared by the system
/// when a device runs out of space; this file cannot, and it is part of the player's own device backup.
final class SaveFile {
    private static let queue = DispatchQueue(label: "quack.save", qos: .utility) // one for the app, also when iOS makes the screen anew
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
        return Self.queue.sync { [url] in try? String(contentsOf: url, encoding: .utf8) } // after any write that is still waiting
    }

    func write(_ text: String) {
        Self.queue.async { [url] in try? Data(text.utf8).write(to: url, options: .atomic) }
    }

    /// Waits until every write is on the disk.
    func finish() { Self.queue.sync {} }
}
