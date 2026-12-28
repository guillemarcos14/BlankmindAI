import XCTest

final class MinimalHomeUITests: XCTestCase {
    func testBasicBlockingWithoutSleepKeepsOriginalHomeAndProgress() {
        let app = launch("product-basic-home")
        func capture(_ name: String) {
            let attachment = XCTAttachment(screenshot: app.screenshot())
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 10))
        XCTAssertTrue(app.otherElements["home-chat-panel"].exists)
        XCTAssertFalse(app.staticTexts["Your distractions. Your choice."].exists)
        capture("home-without-sleep")
        app.buttons["home-tab-control"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["notifications"].exists)
        app.buttons["protection"].tap()
        XCTAssertTrue(app.buttons["schedule"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["automatic protection"].exists)
        app.buttons["back"].tap()
        app.buttons["Data & Permissions"].tap()
        XCTAssertFalse(app.buttons["conversation history"].exists)
        app.buttons["home-tab-progress"].tap()
        XCTAssertTrue(app.buttons["progress-metric"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["progress-all-context"].exists)
        XCTAssertFalse(app.staticTexts["You feel more rested"].exists)
        XCTAssertFalse(app.staticTexts["progress-sleep-required"].exists)
        capture("progress-without-sleep")
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
        app.buttons["home-voice"].tap()
        XCTAssertTrue(app.buttons["Preview device setup"].waitForExistence(timeout: 5), "Anonymous access attempt must open the existing account setup")
    }

    func testProgressShowsRestContextAndPreservesNavigation() {
        let app = launch("product-shell-progress")
        XCTAssertTrue(app.staticTexts["Progress"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["Your sleep data"].exists)
        XCTAssertFalse(app.staticTexts["You feel more rested"].exists)
        XCTAssertTrue(app.buttons["progress-metric"].exists)
        XCTAssertFalse(app.staticTexts["risk signal"].exists)
        app.buttons["progress-metric"].tap()
        app.buttons["Sleep duration"].tap()
        XCTAssertTrue(app.staticTexts["main sleep episode · hours"].exists)
        app.swipeUp()
        app.swipeUp()
        let context = app.buttons["progress-all-context"]
        XCTAssertTrue(context.waitForExistence(timeout: 5))
        context.tap()
        XCTAssertTrue(app.staticTexts["Sleep context"].waitForExistence(timeout: 5))
        app.buttons["back"].firstMatch.tap()
        XCTAssertTrue(app.staticTexts["Your sleep data"].waitForExistence(timeout: 5))
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
    }

    func testControlGroupsKeepSettingsReachableAndRootClear() {
        let app = launch("product-control")
        func capture(_ name: String) {
            let attachment = XCTAttachment(screenshot: app.screenshot())
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        func reveal(_ button: XCUIElement) {
            for _ in 0..<4 {
                if button.isHittable { return }
                app.scrollViews.firstMatch.swipeUp()
            }
        }
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["schedule"].exists)
        XCTAssertFalse(app.buttons["automatic protection"].exists)
        XCTAssertFalse(app.buttons["conversation history"].exists)
        XCTAssertFalse(app.buttons["privacy policy"].exists)
        capture("control-root")
        app.buttons["protection"].tap()
        XCTAssertTrue(app.buttons["schedule"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["automatic protection"].exists)
        capture("control-protection")
        app.buttons["schedule"].tap()
        XCTAssertTrue(app.buttons["back"].waitForExistence(timeout: 5))
        app.buttons["back"].tap()
        XCTAssertTrue(app.buttons["schedule"].waitForExistence(timeout: 5))
        app.buttons["back"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        reveal(app.buttons["Data & Permissions"])
        app.buttons["Data & Permissions"].tap()
        XCTAssertTrue(app.buttons["conversation history"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["health"].exists)
        XCTAssertTrue(app.buttons["screen time"].exists)
        XCTAssertFalse(app.buttons["synthetic sleep"].exists, "Guest cannot enable QA sleep")
        capture("control-data")
        app.buttons["back"].tap()
        reveal(app.buttons["account"])
        app.buttons["account"].tap()
        XCTAssertTrue(app.buttons["manage account"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["privacy policy"].exists)
        XCTAssertTrue(app.buttons["terms of service"].exists)
        capture("control-account")
        app.buttons["back"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
    }

    func testSampleSleepWithoutWatchIsVisibleAndRequiresSeparateAIConsent() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-onboarding-device-sample"
        app.launch()
        let sample = app.buttons["onboarding-sample-sleep"]
        XCTAssertTrue(sample.waitForExistence(timeout: 10))
        XCTAssertTrue(sample.isHittable, "Sample route must be visible before scrolling through Health recovery")
        XCTAssertLessThan(sample.frame.minY, app.buttons["Review access"].frame.minY)
        XCTAssertFalse(app.buttons["onboarding-ai-consent"].exists)
        sample.tap()
        app.alerts.buttons["Use sample data"].tap()
        XCTAssertTrue(app.staticTexts["onboarding-sample-ready"].waitForExistence(timeout: 5))
        XCTAssertEqual(app.buttons["Connect Apple Health"].value as? String, "Not completed")
        let consent = app.buttons["onboarding-ai-consent"]
        XCTAssertTrue(consent.exists)
        for _ in 0..<6 { if consent.isHittable { break }; app.scrollViews.firstMatch.swipeUp() }
        XCTAssertTrue(consent.isHittable)
        consent.tap()
        XCTAssertFalse(app.buttons["onboarding-ai-consent"].exists)
        XCTAssertTrue(app.staticTexts["onboarding-sample-ready"].exists)
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = "sample-sleep-without-watch"
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func testSleepSourceKeepsProductionScreensAndUnmetAccountGate() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-onboarding-device-empty"
        app.launch()
        XCTAssertTrue(app.staticTexts["onboarding-sleep-empty"].waitForExistence(timeout: 10))
        XCTAssertFalse(app.buttons["onboarding-synthetic-demo"].exists, "Anonymous users cannot enable account-scoped sleep")
        XCTAssertFalse(app.buttons["onboarding-sample-sleep"].exists, "Sample sleep must require the signed-in owner")
        XCTAssertFalse(app.staticTexts["synthetic-demo-banner"].exists)
        app.terminate()
        let home = launch()
        home.buttons["home-tab-control"].tap()
        XCTAssertTrue(home.buttons["protection"].waitForExistence(timeout: 5))
        XCTAssertTrue(home.buttons["distractions"].exists)
        home.buttons["home-tab-progress"].tap()
        XCTAssertTrue(home.staticTexts["Progress"].waitForExistence(timeout: 5))
        XCTAssertFalse(home.staticTexts["synthetic-demo-banner"].exists)
        home.buttons["home-tab-chat"].tap()
        XCTAssertTrue(home.buttons["home-voice"].waitForExistence(timeout: 5))
        XCTAssertFalse(home.buttons["Show my sample sleep"].exists)
    }

    func testAppStoreScreenshotsLabelExamplesAndPreserveNavigation() {
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-home"
        app.launchEnvironment["BLANK_APPSTORE_CAPTURE"] = "1"
        app.launch()
        XCTAssertTrue(app.staticTexts["sample-sleep-banner"].waitForExistence(timeout: 10))
        XCTAssertEqual(app.staticTexts["sample-sleep-banner"].label, "Example data")
        XCTAssertFalse(app.staticTexts["Simulator navigation preview"].exists)
        app.buttons["home-tab-control"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["sample-sleep-banner"].exists)
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
    }

    private func launch(_ scenario: String = "product-home", language: String = "en") -> XCUIApplication {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = scenario
        app.launchArguments = ["-AppleLanguages", "(\(language))", "-AppleLocale", language == "es" ? "es_ES" : "en_US"]
        app.launch()
        XCTAssertTrue(app.buttons["home-tab-chat"].waitForExistence(timeout: 10))
        return app
    }

    func testThreeSectionsKeepAllSettingsAndReturnToChat() {
        let app = launch()
        let tabs = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "home-tab-"))
        XCTAssertEqual(tabs.count, 3)
        for tab in tabs.allElementsBoundByIndex {
            XCTAssertGreaterThanOrEqual(tab.frame.width, 44)
            XCTAssertGreaterThanOrEqual(tab.frame.height, 44)
        }
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
        XCTAssertTrue(app.buttons["home-voice"].exists)
        app.buttons["home-tab-control"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["notifications"].exists)
        XCTAssertTrue(app.buttons["distractions"].exists)
        app.buttons["distractions"].tap()
        XCTAssertTrue(app.buttons["back"].waitForExistence(timeout: 5))
        app.buttons["back"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
        app.buttons["home-tab-progress"].tap()
        XCTAssertTrue(app.staticTexts["Progress"].waitForExistence(timeout: 5))
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
    }

    func testLongResponseScrollsWhileVoiceAndTabsStayReachable() {
        let app = launch("product-home-long")
        let voice = app.buttons["home-voice"]
        let original = voice.frame
        let reply = app.scrollViews.firstMatch
        XCTAssertTrue(reply.exists)
        for _ in 0..<10 { reply.swipeUp() }
        let response = app.textViews["assistant-smooth-reply"]
        XCTAssertTrue(response.exists)
        XCTAssertTrue(response.label.contains("End of your evening plan.") || (response.value as? String)?.contains("End of your evening plan.") == true)
        XCTAssertLessThanOrEqual(response.frame.maxY, voice.frame.minY - 20)
        let panel = app.otherElements["home-chat-panel"]
        XCTAssertGreaterThanOrEqual(panel.frame.maxY - reply.frame.maxY, 47)
        XCTAssertEqual(voice.frame, original)
        XCTAssertTrue(app.buttons["home-tab-control"].isHittable)
        XCTAssertGreaterThanOrEqual(voice.frame.width, 44)
        XCTAssertGreaterThanOrEqual(voice.frame.height, 44)
    }

    func testVoiceResponseKeepsOutputClean() {
        let app = launch("product-home-response")
        XCTAssertFalse(app.buttons["voice-replies-toggle"].exists)
        XCTAssertFalse(app.buttons["reply-voice"].exists)
        XCTAssertFalse(app.staticTexts["AI-generated voice"].exists)
        XCTAssertFalse(app.staticTexts["Listen"].exists)
        XCTAssertTrue(app.buttons["home-voice"].isHittable)
        XCTAssertTrue(app.buttons["home-tab-control"].isHittable)
    }

    func testEdgeSwipesNavigateNeighboursAndIgnoreCentreAndVerticalDrags() {
        let app = launch()
        func drag(_ x: CGFloat, _ y: CGFloat, _ endX: CGFloat, _ endY: CGFloat) {
            app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y))
                .press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: endX, dy: endY)))
        }
        // Home has no prior destination; swiping cannot open another tab.
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
        app.buttons["home-tab-control"].tap()
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        app.buttons["protection"].tap()
        XCTAssertTrue(app.buttons["control-unlock-protection"].exists)
        XCTAssertFalse(app.buttons["control-unlock-protection"].isEnabled)
        app.buttons["schedule"].tap()
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["schedule"].waitForExistence(timeout: 5), "Back restores the Protection group")
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["protection"].waitForExistence(timeout: 5))
        app.buttons["protection"].tap()
        app.buttons["automatic protection"].tap()
        XCTAssertTrue(app.switches["Allow automatic protection"].waitForExistence(timeout: 5))
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["schedule"].waitForExistence(timeout: 5), "Back dismisses the top sheet only")
        drag(0.02, 0.5, 0.65, 0.5)
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
        app.buttons["home-tab-progress"].tap()
        XCTAssertTrue(app.staticTexts["Progress"].waitForExistence(timeout: 5))
        drag(0.02, 0.5, 0.65, 0.5)
        XCTAssertTrue(app.buttons["home-voice"].waitForExistence(timeout: 5))
        drag(0.5, 0.5, 0.85, 0.5)
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
        drag(0.02, 0.7, 0.02, 0.3)
        XCTAssertTrue(app.buttons["home-tab-chat"].isSelected)
    }

    func testControlUnlockUsesNoEmergencyAndKeepsCooldown() {
        let app = launch("product-control-active")
        app.buttons["protection"].tap()
        let unlock = app.buttons["control-unlock-protection"]
        XCTAssertTrue(unlock.isEnabled)
        unlock.tap()
        let confirmation = app.buttons["Unlock protection"]
        XCTAssertTrue(confirmation.waitForExistence(timeout: 5))
        confirmation.tap()
        let disabled = expectation(for: NSPredicate(format: "enabled == false"), evaluatedWith: unlock)
        wait(for: [disabled], timeout: 5)
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = "control-unlocked-cooldown"
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func testControlFormsKeepNativeEditingAndDismissal() {
        let app = launch()
        app.buttons["home-tab-control"].tap()
        app.buttons["protection"].tap()
        app.buttons["automatic protection"].tap()
        XCTAssertTrue(app.switches["Allow automatic protection"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.datePickers.firstMatch.exists)
        app.buttons["Done"].tap()
        app.buttons["back"].tap()
        let notices = app.buttons["notifications"]
        if !notices.isHittable { app.scrollViews.firstMatch.swipeUp() }
        notices.tap()
        XCTAssertTrue(app.switches["Receive notifications"].waitForExistence(timeout: 5))
        app.buttons["Done"].tap()
        app.buttons["home-tab-progress"].tap()
        let progressMetric = app.buttons["progress-metric"]
        XCTAssertTrue(progressMetric.waitForExistence(timeout: 5))
        XCTAssertGreaterThanOrEqual(progressMetric.frame.width, 44)
        XCTAssertGreaterThanOrEqual(progressMetric.frame.height, 44)
        app.scrollViews.firstMatch.swipeUp()
        XCTAssertTrue(app.buttons["home-tab-control"].isHittable)
        app.buttons["home-tab-chat"].tap()
        XCTAssertTrue(app.buttons["home-voice"].isHittable)
    }

    func testLargestTextKeepsPreferencesSaveReachable() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-automatic"
        app.launchArguments = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        app.launch()
        XCTAssertTrue(app.switches["Allow automatic protection"].waitForExistence(timeout: 10))
        let save = app.buttons["Save preferences"]
        for _ in 0..<8 {
            if save.isHittable { break }
            app.collectionViews.firstMatch.swipeUp()
        }
        XCTAssertTrue(save.isHittable)
        XCTAssertTrue(app.buttons["Done"].isHittable)
    }

    func testEmergencyConfirmationKeepsNativeTargetAndCancel() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-emergency-active"
        app.launch()
        XCTAssertTrue(app.buttons["spend emergency"].waitForExistence(timeout: 10))
        app.buttons["spend emergency"].tap()
        let confirm = app.buttons["emergency-confirm-unlock"]
        XCTAssertTrue(confirm.waitForExistence(timeout: 5))
        XCTAssertTrue(confirm.isHittable)
        XCTAssertGreaterThanOrEqual(confirm.frame.width, 44)
        XCTAssertGreaterThanOrEqual(confirm.frame.height, 44)
        app.buttons["keep blocking"].tap()
        XCTAssertTrue(app.buttons["spend emergency"].isHittable)
        XCTAssertFalse(confirm.exists)
    }

    func testEmptySleepKeepsRecoveryInPreparation() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-onboarding-device-empty"
        app.launchArguments = ["-AppleLanguages", "(es)", "-AppleLocale", "es_ES"]
        app.launch()
        XCTAssertTrue(app.staticTexts["onboarding-sleep-empty"].waitForExistence(timeout: 10))
        XCTAssertFalse(app.buttons["home-tab-chat"].exists)
        XCTAssertFalse(app.buttons["Choose apps"].exists)
        XCTAssertFalse(app.buttons["Enable notifications"].exists)
        for title in ["Review access", "Set up sleep tracking", "Check again"] {
            let button = app.buttons[title]
            for _ in 0..<6 { if button.isHittable { break }; app.scrollViews.firstMatch.swipeUp() }
            XCTAssertTrue(button.isHittable, title)
        }
    }

    func testFirstConversationOffersAppSelection() {
        let app = launch("product-home-first-use", language: "es")
        XCTAssertTrue(app.buttons["first-use-choose-apps"].waitForExistence(timeout: 10))
        XCTAssertEqual(app.buttons["first-use-choose-apps"].label, "Choose apps")
        XCTAssertFalse(app.buttons["first-use-notifications"].exists)
        XCTAssertTrue(app.buttons["home-voice"].isHittable)
    }

    func testFirstConversationNotificationsCanBeDeferred() {
        let app = launch("product-home-first-use-notifications", language: "es")
        XCTAssertTrue(app.buttons["first-use-notifications"].waitForExistence(timeout: 10))
        XCTAssertFalse(app.buttons["first-use-choose-apps"].exists)
        app.buttons["Not now"].tap()
        XCTAssertFalse(app.buttons["first-use-notifications"].exists)
        XCTAssertTrue(app.buttons["home-voice"].isHittable)
    }

    func testSimulatorCanOpenHomeWithoutHealthFromOnboarding() {
        for scenario in ["product-onboarding-account", "product-onboarding-device-empty"] {
            let app = XCUIApplication()
            app.launchEnvironment["BLANK_UI_SCENARIO"] = scenario
            app.launchArguments = ["-AppleLanguages", "(es)", "-AppleLocale", "es_ES"]
            app.launch()
            let home = app.buttons["Preview Home"]
            XCTAssertTrue(home.waitForExistence(timeout: 10))
            home.tap()
            XCTAssertTrue(app.buttons["home-tab-chat"].waitForExistence(timeout: 10))
            XCTAssertTrue(app.buttons["home-voice"].exists)
            XCTAssertFalse(app.buttons["Connect Apple Health"].exists)
            app.terminate()
        }
    }

    func testLargestTextKeepsOnboardingActionsReachable() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["BLANK_UI_SCENARIO"] = "product-onboarding-account"
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US",
                               "-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        app.launch()
        let apple = app.buttons["Continue with Apple"]
        XCTAssertTrue(apple.waitForExistence(timeout: 10))
        for _ in 0..<8 {
            if apple.isHittable { break }
            app.scrollViews.firstMatch.swipeUp()
        }
        XCTAssertTrue(apple.isHittable)
        app.buttons["Preview device setup"].tap()
        for title in ["Allow Screen Time", "Connect Apple Health"] {
            let action = app.buttons[title]
            XCTAssertTrue(action.waitForExistence(timeout: 5))
            for _ in 0..<8 {
                if action.isHittable { break }
                app.scrollViews.firstMatch.swipeUp()
            }
            XCTAssertTrue(action.isHittable, title)
            XCTAssertGreaterThanOrEqual(action.frame.height, 44)
        }
        XCTAssertTrue(app.buttons["Preview account sign-in"].isHittable)
    }
}


final class BlankedRebrandUITests: XCTestCase {
    func testWelcomeShowsPermissionExplanationBeforeSystemRequest() {
        let app = launch("welcome")
        let welcome = app.buttons["blanked-welcome"]
        XCTAssertTrue(welcome.waitForExistence(timeout: 5))
        capture("blanked-welcome", app: app)

        welcome.tap()
        let access = app.buttons["blanked-permission"]
        XCTAssertTrue(access.waitForExistence(timeout: 5))
        XCTAssertTrue(access.isHittable)
        capture("blanked-permission", app: app)
    }

    func testDurationOptionsAndSessionConfirmation() {
        let home = launch("home")
        let start = home.buttons["blanked-start"]
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        capture("blanked-home", app: home)
        start.tap()
        XCTAssertTrue(home.buttons["blanked-duration-fifteen"].exists)
        XCTAssertTrue(home.buttons["blanked-duration-sixty"].exists)
        XCTAssertTrue(home.buttons["blanked-duration-manual"].exists)
        XCTAssertTrue(home.buttons["blanked-block"].isHittable)
        capture("blanked-duration", app: home)
        home.terminate()

        let active = launch("active")
        XCTAssertTrue(active.buttons["blanked-end"].waitForExistence(timeout: 5))
        capture("blanked-timed-session", app: active)
        active.buttons["blanked-end"].tap()
        XCTAssertTrue(active.buttons["blanked-confirm-end"].waitForExistence(timeout: 5))
        active.buttons["blanked-continue"].tap()
        XCTAssertTrue(active.buttons["blanked-end"].waitForExistence(timeout: 5))
    }

    func testPermissionActionRemainsReachableWithAccessibilityText() {
        let app = XCUIApplication()
        app.launchEnvironment["BLANKED_REBRAND_PREVIEW"] = "permission"
        app.launchArguments = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        app.launch()
        let access = app.buttons["blanked-permission"]
        XCTAssertTrue(access.waitForExistence(timeout: 5))
        if !access.isHittable { app.swipeUp() }
        XCTAssertTrue(access.isHittable)
    }

    private func launch(_ page: String) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchEnvironment["BLANKED_REBRAND_PREVIEW"] = page
        app.launch()
        return app
    }

    private func capture(_ name: String, app: XCUIApplication) {
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
