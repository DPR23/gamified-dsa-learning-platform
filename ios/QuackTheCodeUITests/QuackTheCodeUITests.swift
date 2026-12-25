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

    /// Every word on the page, from top to bottom. (A list from a query comes level by level, so its end is not the end of the page.)
    private func words(_ app: XCUIApplication) -> [String] {
        guard let page = try? app.webViews.firstMatch.snapshot() else { return [] }
        var all: [String] = []
        func read(_ part: XCUIElementSnapshot) {
            if part.elementType == .staticText || part.children.isEmpty, !part.label.isEmpty { all.append(part.label) }
            part.children.forEach(read)
        }
        read(page)
        return all
    }

    /// The game ends every run by itself, with the output or with a message. So this test does not only wait for the
    /// output: it stops at the first ending and says which one it was. No ending at all is the worst result.
    func test1_CppRunsInsideTheApp() {
        let app = open("pad")
        let run = app.webViews.buttons["Run"].firstMatch
        XCTAssertTrue(run.waitForExistence(timeout: 60), "the scratch pad did not open")
        let old = Set(words(app))
        print("STATE Run at \(run.frame), can be tapped: \(run.isHittable)")
        run.tap()
        print("STATE right after the tap: Run at \(run.frame), sheets \(app.sheets.count), alerts \(app.alerts.count), other windows \(app.windows.count)")
        shoot("5-right-after-the-tap")
        let endings = ["It printed", "It ran and printed nothing", "It didn't run", "It crashed", "A check failed", "It never finished", "It doesn't compile yet", "Stopped", "The compiler didn't load"]
        let start = Date()
        var now: [String] = [], news = "", ending: String?, began = false, idle = false, again = false, missed = false
        while ending == nil, !idle, Date().timeIntervalSince(start) < 480 {
            sleep(2)
            now = words(app)
            let after = Int(Date().timeIntervalSince(start))
            let fresh = now.filter { !old.contains($0) }.joined(separator: " | ")
            if fresh != news { print("STATE after \(after) s: \(fresh)"); news = fresh }
            ending = now.first { word in endings.contains { word.hasPrefix($0) } }
            let waiting = now.contains("Nothing has run yet")
            if !now.isEmpty, !waiting { began = true }
            if waiting, !began, after > 15, !again {
                again = true
                missed = true
                print("STATE nothing after \(after) s, second tap. Run at \(run.frame)")
                run.tap()
            }
            idle = waiting && (began || after > 40)
        }
        let printed = now.contains { $0.contains("hello, duck") }
        sleep(3) // the game scrolls to the output, and the note about the compiler goes away
        shoot(printed ? "5-scratch-pad" : "5-scratch-pad-failed")
        XCTAssertFalse(idle, began ? "the page started again in the middle of a run" : "the tap on Run did nothing")
        XCTAssertFalse(missed, "the first tap on Run was lost, the second one worked")
        XCTAssertNotNil(ending, "the game went silent: no output and no message")
        XCTAssertTrue(printed, "the C++ program printed nothing. The game said: \(news)")
        print("STATE printed after \(Int(Date().timeIntervalSince(start))) s")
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
            "acc": ["1": ["r": 141, "w": 19], "2": ["r": 63, "w": 14]], "seen": ["1.0": 1], "streak": ["d": f.string(from: Date()), "n": 14, "best": 14],
            "ach": Dictionary(uniqueKeysWithValues: ["first", "ten", "boss1", "code1", "h1", "st3", "st7"].map { ($0, 1) }),
            "set": ["sfx": 0, "music": 0, "calm": 1, "relaxed": 0, "roam": 1],
        ]
        return String(data: try! JSONSerialization.data(withJSONObject: save), encoding: .utf8)!
    }()
}
