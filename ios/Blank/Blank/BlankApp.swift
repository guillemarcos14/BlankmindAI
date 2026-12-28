import Foundation
import SwiftUI

enum AssistantRemoteNotification {
    static let categoryIdentifier = "BM_PENDING_ACTION"
    static let applyActionIdentifier = "BM_APPLY_NOW"
    static let pollAfterOpenKey = "blankAssistantPollAfterOpen"
    static let tappedActionIDKey = "blankAssistantTappedActionID"
    static let tappedEventIDKey = "blankAssistantTappedEventID"
}

extension Notification.Name {
    static let blankAssistantApplyNowRequested = Notification.Name("blankAssistantApplyNowRequested")
    static let blankAssistantFollowupRequested = Notification.Name("blankAssistantFollowupRequested")
}

// Only private QA archives opt in. Production builds cannot install this cookie.
enum BlankPrivateStageQA {
    static func configure(baseURL: URL?, cookieHeader: String?, storage: HTTPCookieStorage = .shared) {
        #if BLANK_PRIVATE_STAGE_QA
        guard let baseURL, baseURL.scheme == "https",
              baseURL.host == "blank-product-staging-20260926.netlify.app",
              let cookieHeader, !cookieHeader.isEmpty, !cookieHeader.contains("$("),
              !cookieHeader.contains("\r"), !cookieHeader.contains("\n") else { return }
        for pair in cookieHeader.split(separator: ";") {
            let components = pair.trimmingCharacters(in: .whitespaces).split(separator: "=", maxSplits: 1)
            guard components.count == 2, components[0] == "2ef5a74e-af70-4893-a5f6-63fb2537720d",
                  let cookie = HTTPCookie(properties: [
                    .name: "2ef5a74e-af70-4893-a5f6-63fb2537720d", .value: String(components[1]),
                    .domain: baseURL.host!, .path: "/", .secure: "TRUE"
                  ]) else { continue }
            storage.setCookie(cookie)
        }
        #endif
    }
}

@main
struct BlankApp: App {
    var body: some Scene {
        WindowGroup {
            #if DEBUG && targetEnvironment(simulator)
            if ProcessInfo.processInfo.environment["BLANK_UI_SCENARIO"] != nil {
                LegacyBlankPreviewHost()
            } else {
                BlankedView()
            }
            #else
            BlankedView()
            #endif
        }
    }
}

#if DEBUG && targetEnvironment(simulator)
private struct LegacyBlankPreviewHost: View {
    @StateObject private var sessions = SessionStore()
    @StateObject private var purchases = StoreKitPurchaseStore()
    @StateObject private var blocker = ScreenTimeBlocker()

    var body: some View {
        ContentView()
            .environmentObject(sessions)
            .environmentObject(purchases)
            .environmentObject(blocker)
            .environment(\.font, .blankBody)
    }
}
#endif
