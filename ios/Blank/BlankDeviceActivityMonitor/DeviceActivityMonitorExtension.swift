import DeviceActivity
import Foundation
import ManagedSettings

final class DeviceActivityMonitorExtension: DeviceActivityMonitor {
    private let store = ManagedSettingsStore(named: .init(BlankSharedState.sharedProtectionStoreName))

    override func intervalDidStart(for activity: DeviceActivityName) {
        super.intervalDidStart(for: activity)
        releaseIfExpired(activity)
    }

    override func intervalDidEnd(for activity: DeviceActivityName) {
        super.intervalDidEnd(for: activity)
        releaseIfExpired(activity)
    }

    private func releaseIfExpired(_ activity: DeviceActivityName) {
        let name = activity.rawValue
        if name.hasPrefix("BlankRecurringSchedule") {
            ManagedSettingsStore(named: .init("BlankRecurringProtection")).clearAllSettings()
            return
        }
        if name == "BlankDailyLimit" {
            ManagedSettingsStore(named: .init("BlankDailyLimitProtection")).clearAllSettings()
            return
        }
        guard name.hasPrefix("BlankStrategyExpiry:") || name.hasPrefix("BlankStrategyTimer:") else { return }
        let defaults = BlankSharedState.defaults
        // The app completes the persisted session when it next opens. Leave its
        // deadline intact so it can distinguish a timeout from a manual ending.
        BlankSharedState.withProtectionLock(defaults: defaults) {
            guard Self.strategyHasExpired(defaults: defaults) else { return }
            store.clearAllSettings()
            ManagedSettingsStore().clearAllSettings()
        }
    }

    private static func strategyHasExpired(defaults: UserDefaults, now: Date = Date()) -> Bool {
        guard defaults.bool(forKey: BlankSharedState.Keys.isBlankActive),
              let end = defaults.object(forKey: BlankSharedState.Keys.blankActiveUntil) as? TimeInterval else { return false }
        return now.timeIntervalSince1970 >= end
    }
}