import FamilyControls
import ManagedSettings
import SwiftUI

@MainActor
final class BlankedProtection: ObservableObject {
    enum StartResult {
        case started, permissionRequired, emptySelection, couldNotSchedule
    }

    private enum Key {
        static let introduced = "blankedRebrandIntroduced"
        static let everAuthorized = "blankedRebrandWasAuthorized"
        static let snapshot = "blankedRebrandActiveSelection"
        static let needsSelection = "blankedRebrandNeedsNewSelection"
        static let completed = "blankedRebrandCompleted"
        static let oldSetup = "setupComplete"
    }

    @Published private(set) var selection: FamilyActivitySelection
    @Published private(set) var isActive = false
    @Published private(set) var endsAt: Date?
    @Published private(set) var activeCount = 0
    @Published private(set) var hasAccess = false
    @Published private(set) var needsNewSelection: Bool
    @Published private(set) var wasAuthorized: Bool
    @Published private(set) var introduced: Bool
    @Published private(set) var completionPending = false

    let upgraded: Bool
    private let defaults: UserDefaults
    private let blocker: ScreenTimeBlocker
    private let protectionID = BlankSharedState.canonicalProtectionId
    private var didRestore = false

    init(defaults: UserDefaults = BlankSharedState.defaults) {
        self.defaults = defaults
        self.blocker = ScreenTimeBlocker(store: ManagedSettingsStore(named: .init(BlankSharedState.sharedProtectionStoreName)))
        let key = BlankSharedState.Keys.selection
        if defaults.object(forKey: key) == nil,
           defaults.object(forKey: Key.oldSetup) == nil,
           defaults !== UserDefaults.standard {
            for legacyKey in [key, Key.oldSetup, BlankSharedState.Keys.isBlankActive,
                              BlankSharedState.Keys.blankActiveSince, BlankSharedState.Keys.blankActiveUntil,
                              BlankSharedState.Keys.sessions, BlankSharedState.Keys.usageEvents] {
                if let value = UserDefaults.standard.object(forKey: legacyKey) {
                    defaults.set(value, forKey: legacyKey)
                }
            }
        }
        let storedSelection = BlankSharedState.loadSelection(from: defaults)
        selection = storedSelection ?? FamilyActivitySelection()
        introduced = defaults.bool(forKey: Key.introduced)
        upgraded = defaults.bool(forKey: Key.oldSetup) || defaults.object(forKey: key) != nil
        needsNewSelection = defaults.bool(forKey: Key.needsSelection)
            || (storedSelection == nil && defaults.object(forKey: key) != nil)
        wasAuthorized = defaults.bool(forKey: Key.everAuthorized)
    }

    var selectionCount: Int { Self.snapshot(selection).totalCount }

    func acknowledgeIntroduction() {
        introduced = true
        defaults.set(true, forKey: Key.introduced)
    }

    func acknowledgeCompletion() {
        completionPending = false
        defaults.removeObject(forKey: Key.completed)
    }

    func restore() {
        blocker.refreshAuthorizationStatus()
        hasAccess = blocker.hasAuthorization

        if !didRestore {
            didRestore = true
            // Retire installed monitors from versions with schedules and daily limits.
            // Their stored choices are retained for existing installations.
            _ = DeviceActivityTimerScheduler.syncRecurringSchedule(BlankFocusSchedule())
            DeviceActivityTimerScheduler.stopDailyLimit()
        }

        if hasAccess {
            recordAuthorization()
        } else if wasAuthorized || upgraded {
            invalidateSelection()
            endLocally(reason: .unknown)
        }

        finishIfExpired()
        let state = BlankSharedState.loadActiveState(defaults: defaults)
        let activeSelection = loadActiveSelection() ?? selection
        let count = Self.snapshot(activeSelection).totalCount

        if hasAccess, state.isActive, count > 0 {
            if let end = state.endsAt, !DeviceActivityTimerScheduler.isMonitoringExpiry(protectionId: protectionID) {
                guard DeviceActivityTimerScheduler.start(protectionId: protectionID, expiresAt: end) else {
                    endLocally(reason: .unknown)
                    ManagedSettingsStore().clearAllSettings()
                    return
                }
            }
            blocker.updateSelection(activeSelection, isBlankActive: true)
            isActive = true
            endsAt = state.endsAt
            activeCount = count
        } else {
            if state.isActive {
                invalidateSelection()
                endLocally(reason: .unknown)
            }
            isActive = false
            endsAt = nil
            activeCount = 0
            blocker.clear()
        }
        // After the new shared store is applied, remove any restriction left by the former default store.
        ManagedSettingsStore().clearAllSettings()
        completionPending = defaults.bool(forKey: Key.completed)
    }

    func requestAccess() async -> Bool {
        _ = await blocker.requestAuthorization()
        hasAccess = blocker.hasAuthorization
        if hasAccess {
            recordAuthorization()
        }
        return hasAccess
    }

    @discardableResult
    func saveSelection(_ value: FamilyActivitySelection) -> Bool {
        guard hasAccess, let data = try? JSONEncoder().encode(value) else { return false }
        defaults.set(data, forKey: BlankSharedState.Keys.selection)
        defaults.removeObject(forKey: Key.needsSelection)
        defaults.set(true, forKey: Key.oldSetup)
        needsNewSelection = false
        selection = value
        return true
    }

    func start(minutes: Int?, now: Date = Date()) -> StartResult {
        blocker.refreshAuthorizationStatus()
        hasAccess = blocker.hasAuthorization
        guard hasAccess else {
            invalidateSelection()
            return .permissionRequired
        }
        guard !isActive else { return .started }
        guard selectionCount > 0 else { return .emptySelection }
        guard let data = try? JSONEncoder().encode(selection) else { return .couldNotSchedule }

        let end = minutes.map { now.addingTimeInterval(TimeInterval($0 * 60)) }
        if let end, !DeviceActivityTimerScheduler.start(protectionId: protectionID, expiresAt: end) {
            return .couldNotSchedule
        }

        BlankSharedState.withProtectionLock(defaults: defaults) {
            acknowledgeCompletion()
            defaults.set(data, forKey: Key.snapshot)
            defaults.set(now.timeIntervalSince1970, forKey: BlankSharedState.Keys.blankActiveSince)
            defaults.set(end?.timeIntervalSince1970, forKey: BlankSharedState.Keys.blankActiveUntil)
            defaults.set(true, forKey: BlankSharedState.Keys.isBlankActive)
            saveStartedSession(now: now, minutes: minutes)
            blocker.updateSelection(selection, isBlankActive: true)
        }
        endsAt = end
        activeCount = selectionCount
        isActive = true
        return .started
    }

    func endManually() {
        endLocally(reason: .manual)
        acknowledgeCompletion()
    }

    func finishIfExpired(now: Date = Date()) {
        BlankSharedState.withProtectionLock(defaults: defaults) {
            if BlankSharedState.finishExpiredBlock(defaults: defaults, now: now) {
                defaults.set(true, forKey: Key.completed)
            }
            guard defaults.bool(forKey: Key.completed),
                  !BlankSharedState.loadActiveState(now: now, defaults: defaults).isActive else { return }
            blocker.clear()
            defaults.removeObject(forKey: Key.snapshot)
            isActive = false
            endsAt = nil
            activeCount = 0
            completionPending = true
        }
    }

    private func endLocally(reason: BlankEndedReason) {
        BlankSharedState.withProtectionLock(defaults: defaults) {
            blocker.clear()
            let keys = BlankSharedState.Keys.self
            if defaults.bool(forKey: keys.isBlankActive) {
                var history = storedSessions()
                if let index = history.lastIndex(where: { $0.isActive }) {
                    history[index].end(endedReason: reason)
                    storeSessions(history)
                }
            }
            defaults.set(false, forKey: keys.isBlankActive)
            defaults.removeObject(forKey: keys.blankActiveSince)
            defaults.removeObject(forKey: keys.blankActiveUntil)
            defaults.removeObject(forKey: Key.snapshot)
        }
        DeviceActivityTimerScheduler.stop(protectionId: protectionID)
        isActive = false
        endsAt = nil
        activeCount = 0
    }

    private func recordAuthorization() {
        defaults.set(true, forKey: Key.everAuthorized)
        wasAuthorized = true
    }

    private func invalidateSelection() {
        if selectionCount > 0 || needsNewSelection {
            defaults.set(true, forKey: Key.needsSelection)
            needsNewSelection = true
        }
        defaults.removeObject(forKey: BlankSharedState.Keys.selection)
        selection = FamilyActivitySelection()
    }

    private func loadActiveSelection() -> FamilyActivitySelection? {
        guard let data = defaults.data(forKey: Key.snapshot) else { return nil }
        return try? JSONDecoder().decode(FamilyActivitySelection.self, from: data)
    }

    private func storedSessions() -> [BlankSession] {
        defaults.data(forKey: BlankSharedState.Keys.sessions)
            .flatMap { try? JSONDecoder().decode([BlankSession].self, from: $0) } ?? []
    }

    private func storeSessions(_ sessions: [BlankSession]) {
        if let data = try? JSONEncoder().encode(sessions) {
            defaults.set(data, forKey: BlankSharedState.Keys.sessions)
        }
    }

    private func saveStartedSession(now: Date, minutes: Int?) {
        var history = storedSessions()
        if let previous = history.lastIndex(where: { $0.isActive }) {
            history[previous].end(at: now, endedReason: .unknown)
        }
        history.append(BlankSession(profileId: protectionID, strategy: .manual, startedAt: now,
                                    entryMode: .app, selectionSnapshot: Self.snapshot(selection),
                                    modeName: BlankSharedState.canonicalProtectionName,
                                    plannedDurationMinutes: minutes))
        storeSessions(history)
    }

    private static func snapshot(_ selection: FamilyActivitySelection) -> BlankSelectionSnapshot {
        BlankSelectionSnapshot(applicationCount: selection.applicationTokens.count,
                               categoryCount: selection.categoryTokens.count,
                               webDomainCount: selection.webDomainTokens.count)
    }
}