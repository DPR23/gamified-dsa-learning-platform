import SwiftUI

@main
struct QuackTheCodeApp: App {
    var body: some Scene {
        WindowGroup {
            GameScreen().ignoresSafeArea()
        }
    }
}

struct GameScreen: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameViewController { GameViewController() }
    func updateUIViewController(_ controller: GameViewController, context: Context) {}
}
