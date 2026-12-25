import XCTest

/// Runs the real app in the simulator: the C++ compiler must work from inside the app, a save must survive a restart,
/// and every page that goes into the store listing is photographed.
final class QuackTheCodeUITests: XCTestCase {
    override func setUp() { continueAfterFailure = false }

    private func open(_ place: String, save: String? = QuackTheCodeUITests.save) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchEnvironment["QUACK_PLACE"] = place
        if let save { app.launchEnvironment["QUACK_SAVE"] = save }
        app.launch()
        return app
    }

    private func shoot(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    private func text(_ app: XCUIApplication, _ part: String) -> XCUIElement {
        app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", part)).firstMatch
    }

    func test1_CppRunsInsideTheApp() {
        let app = open("pad")
        let run = app.webViews.buttons["Run"].firstMatch
        XCTAssertTrue(run.waitForExistence(timeout: 60), "the scratch pad did not open")
        run.tap()
        XCTAssertTrue(text(app, "hello, duck").waitForExistence(timeout: 240), "the C++ program printed nothing")
        shoot("5-scratch-pad")
    }

    func test2_AFirstVisitAndARestart() {
        let app = open("", save: "")
        let begin = app.webViews.buttons["I know some DSA"].firstMatch
        XCTAssertTrue(begin.waitForExistence(timeout: 60), "the title page did not open")
        shoot("0-title")
        begin.tap()
        let roam = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Free roam'")).firstMatch
        XCTAssertTrue(roam.waitForExistence(timeout: 20))
        roam.tap()
        XCTAssertTrue(text(app, "Array Shallows").waitForExistence(timeout: 30))
        sleep(2)
        app.terminate()

        let again = open("", save: nil)
        XCTAssertTrue(text(again, "Array Shallows").waitForExistence(timeout: 60), "the save did not survive a restart")
    }

    func test3_ThePapersOpenInTheApp() {
        let app = open("log")
        let privacy = app.webViews.buttons["Privacy"].firstMatch
        XCTAssertTrue(privacy.waitForExistence(timeout: 60))
        privacy.tap()
        XCTAssertTrue(app.webViews.otherElements["Privacy policy"].waitForExistence(timeout: 20) || text(app, "Privacy policy").waitForExistence(timeout: 5))
        shoot("9-privacy")
    }

    func test4_PicturesForTheStore() {
        for (name, place, wait) in [("1-river", "river", "Array Shallows"), ("2-level", "level-17", "Hour 17"), ("6-nest", "nest", "The nest"), ("7-bugs", "bugdex", "Bug cabinet"), ("8-log", "log", "Ship's log")] {
            let app = open(place)
            XCTAssertTrue(text(app, wait).waitForExistence(timeout: 60), "\(place) did not open")
            sleep(2)
            shoot(name)
            if place == "level-17" {
                for (stage, shot) in [("Learn", "3-learn"), ("Battle", "4-battle")] {
                    let go = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS[c] %@", stage)).firstMatch
                    guard go.waitForExistence(timeout: 10) else { continue }
                    go.tap()
                    sleep(4)
                    shoot(shot)
                    app.terminate()
                    app.launch()
                    _ = text(app, wait).waitForExistence(timeout: 60)
                }
            }
            app.terminate()
        }
    }

    /// A player some way down the river, so the pictures show a game in progress.
    private static let save: String = {
        var stars: [String: Any] = [:], bugs: [String: Any] = [:], days: [String: Any] = [:]
        for n in 1...16 { stars[String(n)] = 15; bugs[String(n)] = 1 }
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        for k in 0..<14 { days[f.string(from: Date().addingTimeInterval(Double(-k) * 86400))] = 1500 + (k * 733) % 2600 }
        let save: [String: Any] = [
            "v": 1, "e": 1, "t": 1, "intro": 1, "xp": 2600, "crumbs": 420, "spent": 0, "stars": stars, "bugs": bugs, "sec": 47000, "days": days,
            "acc": ["1": ["r": 141, "w": 19], "2": ["r": 63, "w": 14]], "seen": ["1.0": 1],
            "ach": Dictionary(uniqueKeysWithValues: ["first", "ten", "half", "all", "boss1", "boss5", "boss10", "code1", "code25", "code100", "perf5", "perf25", "st3", "st7", "st30", "h1", "h25", "h100", "arc", "hat5", "side10", "stars"].map { ($0, 1) }),
            "set": ["sfx": 0, "music": 0, "calm": 1, "relaxed": 0, "roam": 1],
        ]
        return String(data: try! JSONSerialization.data(withJSONObject: save), encoding: .utf8)!
    }()
}
