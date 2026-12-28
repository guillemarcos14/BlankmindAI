import ManagedSettings
import ManagedSettingsUI
import UIKit

final class ShieldConfigurationExtension: ShieldConfigurationDataSource {
    override func configuration(shielding application: Application) -> ShieldConfiguration {
        makeConfiguration(name: application.localizedDisplayName)
    }

    override func configuration(shielding application: Application, in category: ActivityCategory) -> ShieldConfiguration {
        makeConfiguration(name: application.localizedDisplayName)
    }

    override func configuration(shielding webDomain: WebDomain) -> ShieldConfiguration {
        makeConfiguration(name: webDomain.domain)
    }

    override func configuration(shielding webDomain: WebDomain, in category: ActivityCategory) -> ShieldConfiguration {
        makeConfiguration(name: webDomain.domain)
    }

    private func makeConfiguration(name: String?) -> ShieldConfiguration {
        let surface = UIColor(red: 22 / 255, green: 22 / 255, blue: 23 / 255, alpha: 1)
        let ink = UIColor(red: 241 / 255, green: 240 / 255, blue: 235 / 255, alpha: 1)
        let details = UIColor(red: 195 / 255, green: 194 / 255, blue: 199 / 255, alpha: 1)
        let subtitle = name.map { "\($0) está en pausa con Blanked." } ?? "Este contenido está en pausa con Blanked."
        return ShieldConfiguration(
            backgroundBlurStyle: nil,
            backgroundColor: surface,
            icon: UIImage(named: "BlankedShieldIcon", in: .main, compatibleWith: nil),
            title: .init(text: "En pausa", color: ink),
            subtitle: .init(text: subtitle, color: details),
            primaryButtonLabel: .init(text: "Cerrar", color: surface),
            primaryButtonBackgroundColor: ink
        )
    }
}