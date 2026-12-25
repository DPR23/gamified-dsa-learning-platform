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
        let start = Date()
        var printed = false
        while !printed, Date().timeIntervalSince(start) < 300 {
            printed = text(app, "hello, duck").waitForExistence(timeout: 15)
            if !printed {
                let seen = app.webViews.staticTexts.allElementsBoundByIndex.suffix(6).map(\.label).joined(separator: " | ")
                print("STATE after \(Int(Date().timeIntervalSince(start))) s: \(seen)")
            }
        }
        if !printed { shoot("5-scratch-pad-failed") }
        XCTAssertTrue(printed, "the C++ program printed nothing")
        print("STATE printed after \(Int(Date().timeIntervalSince(start))) s")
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

    /// One page, one start: the river is a big picture, and looking for things on it takes the test tool a while.
    private func picture(_ name: String, at place: String, showing part: String, then stage: String? = nil) {
        let app = open(place)
        XCTAssertTrue(text(app, part).waitForExistence(timeout: 120), "\(place) did not open")
        if let stage {
            let go = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH[c] %@", stage)).firstMatch
            XCTAssertTrue(go.waitForExistence(timeout: 30), "no way into \(stage)")
            go.tap()
        }
        sleep(4)
        shoot(name)
        app.terminate()
    }

    func test4_River() {
        let app = open("river")
        let here = app.webViews.links.matching(NSPredicate(format: "label CONTAINS 'The complement trick'")).firstMatch
        let found = here.waitForExistence(timeout: 120)
        sleep(4)
        shoot("1-river")
        XCTAssertTrue(found, "the river did not open at the player's level")
    }
    func test4_Level() { picture("2-level", at: "level-17", showing: "Level 17 of 100") }
    func test4_Learn() { picture("3-learn", at: "level-17", showing: "Level 17 of 100", then: "Learn") }
    func test4_Battle() { picture("4-battle", at: "level-17", showing: "Level 17 of 100", then: "Battle") }
    func test4_Nest() { picture("6-nest", at: "nest", showing: "The nest") }
    func test4_Bugs() { picture("7-bugs", at: "bugdex", showing: "Bug cabinet") }
    func test4_Log() { picture("8-log", at: "log", showing: "Ship's log") }

    /// A player some way down the river, so the pictures show a game in progress.
    private static let save: String = {
        var stars: [String: Any] = [:], bugs: [String: Any] = [:], days: [String: Any] = [:]
        for n in 1...16 { stars[String(n)] = 15; bugs[String(n)] = 1 }
        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX")
        for k in 0..<14 { days[f.string(from: Date().addingTimeInterval(Double(-k) * 86400))] = 1500 + (k * 733) % 2600 }
        let save: [String: Any] = [
            "v": 1, "e": 1, "t": 1, "intro": 1, "xp": 2600, "crumbs": 420, "spent": 0, "stars": stars, "bugs": bugs, "sec": 47000, "days": days,
            "acc": ["1": ["r": 141, "w": 19], "2": ["r": 63, "w": 14]], "seen": ["1.0": 1],
            "ach": Dictionary(uniqueKeysWithValues: ["first", "ten", "boss1", "code1", "h1"].map { ($0, 1) }),
            "set": ["sfx": 0, "music": 0, "calm": 1, "relaxed": 0, "roam": 1],
        ]
        return String(data: try! JSONSerialization.data(withJSONObject: save), encoding: .utf8)!
    }()
}
