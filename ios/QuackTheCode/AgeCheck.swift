import DeclaredAgeRange
import UIKit

/// Some laws (Texas since 2026, California from 2027) make every app ask the App Store for the player's age range.
/// iOS knows whether such a law covers this player. Only then does the game ask, once for each version.
/// The river is the same for every age, so the answer changes nothing: it is not kept, logged or passed to the game.
enum AgeCheck {
    @MainActor private static var ran = false // since the app started

    @MainActor
    static func runWhereTheLawAsks(in screen: UIViewController) async {
        guard #available(iOS 26.2, *), !ran, asked() != version else { return }
        ran = true
        do {
            guard try await isAsked() else { return } // nothing is written down: a law may start later, or the player may move
            _ = try await AgeRangeService.shared.requestAgeRange(ageGates: 13, 16, 18, in: screen)
            remember()
        } catch {
            // No answer, or the service is not there. The player can go on, and the next start tries again.
        }
    }

    @available(iOS 26.2, *)
    private static func isAsked() async throws -> Bool {
        if #available(iOS 26.4, *) {
            return try await AgeRangeService.shared.requiredRegulatoryFeatures.contains(.declaredAgeRangeRequired)
        }
        return try await AgeRangeService.shared.isEligibleForAgeFeatures
    }

    // Only the app's version is written down, never anything about age.
    private static let note = URL.applicationSupportDirectory.appendingPathComponent("age-check-version.txt")
    private static let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
    private static func asked() -> String? { try? String(contentsOf: note, encoding: .utf8) }
    private static func remember() { try? Data(version.utf8).write(to: note, options: .atomic) }
}
