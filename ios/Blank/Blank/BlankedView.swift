import FamilyControls
import SwiftUI
import UIKit

private struct BlankedDesktopWelcome: View {
    let onStart: () -> Void

    private let silver = Color(white: 0.753)
    private let charcoal = Color(white: 0.18)
    private let paper = Color(red: 0.99, green: 0.98, blue: 0.95)
    private let navy = Color(red: 0, green: 0, blue: 0.5)

    var body: some View {
        GeometryReader { proxy in
            ScrollView {
                window
                    .frame(maxWidth: 345)
                    .padding(.horizontal, 24)
                    .padding(.vertical, 44)
                    .frame(maxWidth: .infinity, minHeight: proxy.size.height)
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .background {
            GeometryReader { proxy in
                Image("BlankedCoastalWallpaper")
                    .resizable()
                    .scaledToFill()
                    .frame(width: proxy.size.width, height: proxy.size.height)
                    .clipped()
                    .accessibilityHidden(true)
            }
            .background(navy)
            .ignoresSafeArea()
        }
    }

    private var window: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Image(systemName: "pause.fill")
                    .accessibilityHidden(true)
                Text("Blanked")
                Spacer(minLength: 0)
            }
            .font(.subheadline.weight(.bold))
            .foregroundStyle(.white)
            .padding(.horizontal, 10)
            .padding(.vertical, 7)
            .background {
                LinearGradient(
                    colors: [navy, Color(red: 0.086, green: 0.447, blue: 0.663)],
                    startPoint: .leading,
                    endPoint: .trailing
                )
            }

            VStack(alignment: .leading, spacing: 12) {
                Image(systemName: "pause.fill")
                    .font(.system(size: 21, weight: .semibold))
                    .foregroundStyle(.white)
                    .frame(width: 42, height: 42)
                    .background(navy)
                    .overlay { Rectangle().strokeBorder(.white.opacity(0.45), lineWidth: 1) }
                    .accessibilityHidden(true)

                Text("Recupera tu tiempo.")
                    .font(.title2.weight(.bold))
                    .accessibilityAddTraits(.isHeader)

                Text("Pon en pausa las apps que te distraen durante el tiempo que tú elijas.")
                    .font(.body)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .foregroundStyle(Color(white: 0.09))
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(paper)

            Button(action: onStart) {
                Text("Empezar")
                    .font(.body.weight(.semibold))
                    .foregroundStyle(Color(white: 0.09))
                    .padding(.horizontal, 23)
                    .padding(.vertical, 8)
                    .frame(minWidth: 112, minHeight: 44)
                    .background(silver)
                    .overlay { bevel }
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("blanked-welcome")
            .frame(maxWidth: .infinity, alignment: .trailing)
            .padding(10)
            .background(alignment: .top) {
                Rectangle().fill(Color(white: 0.5)).frame(height: 1)
            }
        }
        .padding(3)
        .background(silver)
        .overlay { bevel }
        .shadow(color: .black.opacity(0.38), radius: 12, x: 3, y: 7)
    }

    private var bevel: some View {
        Rectangle()
            .strokeBorder(charcoal, lineWidth: 1)
            .overlay(alignment: .top) {
                Rectangle().fill(.white).frame(height: 1).padding(.trailing, 1)
            }
            .overlay(alignment: .leading) {
                Rectangle().fill(.white).frame(width: 1).padding(.bottom, 1)
            }
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}

@MainActor
struct BlankedView: View {
    private enum Page: String {
        case loading, welcome, permission, requesting, denied, revoked, updated, selectionUnavailable
        case home, duration, starting, active, confirmEnd, completed, ended, error, settings, appearance
    }

    private enum Theme: String, CaseIterable {
        case dark, light, forest, mint

        var name: String {
            switch self {
            case .dark: "negro"
            case .light: "claro"
            case .forest: "bosque"
            case .mint: "menta"
            }
        }

        var background: Color {
            switch self {
            case .dark: Color(red: 3 / 255, green: 3 / 255, blue: 3 / 255)
            case .light: Color(red: 252 / 255, green: 251 / 255, blue: 246 / 255)
            case .forest: Color(red: 17 / 255, green: 61 / 255, blue: 49 / 255)
            case .mint: Color(red: 188 / 255, green: 230 / 255, blue: 206 / 255)
            }
        }

        var ink: Color {
            switch self {
            case .dark: Color(red: 241 / 255, green: 240 / 255, blue: 235 / 255)
            case .light: Color(red: 27 / 255, green: 33 / 255, blue: 26 / 255)
            case .forest: Color(red: 226 / 255, green: 237 / 255, blue: 222 / 255)
            case .mint: Color(red: 35 / 255, green: 76 / 255, blue: 58 / 255)
            }
        }

        var colorScheme: ColorScheme { self == .light || self == .mint ? .light : .dark }
    }

    private enum Duration: String, CaseIterable {
        case fifteen, twentyFive, fortyFive, sixty, manual

        var minutes: Int? {
            switch self {
            case .fifteen: 15
            case .twentyFive: 25
            case .fortyFive: 45
            case .sixty: 60
            case .manual: nil
            }
        }

        var label: String { minutes.map { "\($0) min" } ?? "hasta que termine" }
    }

    @StateObject private var protection = BlankedProtection()
    @AppStorage("blankedRebrandTheme", store: BlankSharedState.defaults) private var theme: Theme = .dark
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.openURL) private var openURL
    @State private var page: Page = .loading
    @State private var duration: Duration = .twentyFive
    @State private var draft = FamilyActivitySelection()
    @State private var showingPicker = false
    @State private var authorizationTask: Task<Void, Never>?
    @State private var hasLaunched = false
    @State private var animateEntrance = true
    @State private var pickerFailure = false

    private var previewPage: Page? {
        #if DEBUG && targetEnvironment(simulator)
        guard let value = ProcessInfo.processInfo.environment["BLANKED_REBRAND_PREVIEW"] else { return nil }
        return Page(rawValue: value)
        #else
        return nil
        #endif
    }

    var body: some View {
        Group {
            if page == .welcome {
                BlankedDesktopWelcome { go(.permission) }
            } else {
                protectionLayout
            }
        }
        .background(theme.background.ignoresSafeArea())
        .ignoresSafeArea(edges: .top)
        .statusBarHidden(!typeSize.isAccessibilitySize)
        .foregroundStyle(theme.ink)
        .tint(theme.ink)
        .preferredColorScheme(page == .welcome ? .light : theme.colorScheme)
        .id(page)
        .task {
            guard !hasLaunched else { return }
            hasLaunched = true
            UIDevice.current.isBatteryMonitoringEnabled = true
            if let previewPage {
                go(previewPage)
                return
            }
            protection.restore()
            go(firstPage)
        }
        .task(id: protection.endsAt) {
            guard previewPage == nil, let end = protection.endsAt else { return }
            let delay = max(0, end.timeIntervalSinceNow)
            try? await Task.sleep(nanoseconds: UInt64(min(delay, 86_400) * 1_000_000_000))
            guard !Task.isCancelled else { return }
            protection.finishIfExpired()
            if protection.completionPending { go(.completed) }
        }
        .task(id: page) {
            guard page == .permission, animateEntrance, !reduceMotion, scenePhase == .active else { return }
            await playWritingHaptics(permissionCopy)
        }
        .onChange(of: scenePhase) { phase in
            guard phase == .active, hasLaunched, previewPage == nil, page != .requesting else { return }
            protection.restore()
            if protection.wasAuthorized, !protection.hasAccess {
                showingPicker = false
                go(.revoked)
            } else if protection.completionPending {
                go(.completed)
            } else if page == .revoked, protection.hasAccess {
                go(protection.needsNewSelection ? .selectionUnavailable : .home)
            }
        }
        .sheet(isPresented: $showingPicker) { picker }
        .alert("No se pudo guardar la selección", isPresented: $pickerFailure) {
            Button("Aceptar", role: .cancel) {}
        } message: {
            Text("Comprueba el permiso de Tiempo de uso y vuelve a intentarlo.")
        }
    }

    private var protectionLayout: some View {
        GeometryReader { proxy in
            let scale = min(proxy.size.width / 393, 1.15)
            let height = max(710, proxy.size.height / scale)
            ScrollView {
                if typeSize.isAccessibilitySize {
                    accessibleLayout
                        .frame(maxWidth: 475)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 30)
                        .frame(maxWidth: .infinity, minHeight: proxy.size.height)
                } else {
                    phoneLayout(height: height)
                        .frame(width: 393, height: height)
                        .scaleEffect(scale, anchor: .top)
                        .frame(width: 393 * scale, height: height * scale, alignment: .topLeading)
                        .frame(maxWidth: .infinity)
                }
            }
            .scrollIndicators(.hidden)
        }
    }

    private var firstPage: Page {
        if protection.isActive { return .active }
        if protection.completionPending { return .completed }
        if protection.introduced || protection.upgraded {
            if !protection.hasAccess { return protection.wasAuthorized || protection.upgraded ? .revoked : .denied }
            if protection.needsNewSelection { return .selectionUnavailable }
            return protection.introduced ? .home : .updated
        }
        return .welcome
    }

    private var permissionCopy: [[String]] {
        [["tú eliges qué apps", "quedan fuera."],
         ["tiempo de uso las bloquea", "mientras tú haces lo tuyo."]]
    }

    private var homePage: Page { protection.isActive ? .active : .home }
    private var selectedCount: Int { previewPage == .home || previewPage == .updated ? 3 : protection.selectionCount }
    private var hasSelectedApps: Bool { selectedCount > 0 }

    private func phoneLayout(height: CGFloat) -> some View {
        ZStack(alignment: .topLeading) {
            if hasHeader {
                VStack(spacing: 5) {
                    statusBar
                    header
                }
                .padding(.top, 14)
                .padding(.horizontal, 28)
            }

            illustration
                .frame(maxWidth: .infinity)
                .padding(.top, height * illustrationOffset)

            if page == .home {
                HStack(alignment: .top, spacing: 12) {
                    ink(hasSelectedApps ? ["tiempo", "para", "ti"] : ["tú", "eliges"], size: 25)
                    symbol("arrowBottomTrailing", width: 35, height: 28).padding(.top, 51)
                }
                .padding(.leading, 34)
                .padding(.top, 148)
            }

            details
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 33)
                .padding(.top, height * copyOffset)

            if page == .active {
                activeTimer
                    .frame(maxWidth: .infinity)
                    .padding(.top, height * 0.34)
            }

            VStack {
                Spacer(minLength: 0)
                footer
            }
            .padding(.horizontal, 28)
            .padding(.bottom, page == .home || page == .active ? 25 : 58)
        }
    }

    private var accessibleLayout: some View {
        VStack(alignment: .leading, spacing: 24) {
            if hasHeader { header }
            illustration
            if page == .active { activeTimer }
            details
            footer
        }
    }

    private var hasHeader: Bool {
        [.home, .duration, .active, .confirmEnd, .settings, .appearance, .error, .revoked].contains(page)
    }

    private var illustrationOffset: CGFloat { 0.30 }

    private var copyOffset: CGFloat {
        switch page {
        case .permission, .requesting, .starting, .completed, .ended, .updated: 0.54
        case .home: 0.555
        case .active: 0.615
        case .duration, .settings, .appearance: 0.205
        default: 0.46
        }
    }

    @ViewBuilder private var illustration: some View {
        switch page {
        case .permission, .requesting, .completed, .updated:
            symbol("sunrise", width: 193, height: 113, thickness: 1.55)
        case .starting, .ended:
            symbol("stone", width: 124, height: 86)
        default:
            EmptyView()
        }
    }

    private var statusBar: some View {
        let start = Calendar.current.dateInterval(of: .minute, for: .now)?.start ?? .now
        return TimelineView(.periodic(from: start, by: 60)) { context in
            let clock = Calendar.current.dateComponents([.hour, .minute], from: context.date)
            let label = String(format: "%02d:%02d", clock.hour ?? 0, clock.minute ?? 0)
            HStack {
                ink(label, size: 21).id(label)
                Spacer()
                ZStack {
                    symbol("battery", width: 42, height: 26, animated: false)
                    if UIDevice.current.batteryState == .charging || UIDevice.current.batteryState == .full {
                        symbol("zap", width: 11, height: 13, animated: false)
                    }
                }
            }
            .padding(.horizontal, 16)
        }
        .accessibilityHidden(true)
    }

    private var header: some View {
        HStack {
            switch page {
            case .home, .active, .revoked:
                ink("blanked.", size: 25, animated: false)
                Spacer()
                if page != .revoked {
                    Button { go(.settings) } label: {
                        Circle().fill(theme.ink).frame(width: 17, height: 16)
                            .rotationEffect(.degrees(-11))
                            .frame(width: 44, height: 44)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Ajustes")
                    .accessibilityIdentifier("blanked-settings")
                }
            default:
                switch page {
                case .appearance: quietButton("‹ ajustes", id: "blanked-back") { go(.settings) }
                case .confirmEnd: quietButton("‹ sesión", id: "blanked-back") { go(.active) }
                default: quietButton("‹ inicio", id: "blanked-back") { go(homePage) }
                }
                Spacer()
            }
        }
    }

    @ViewBuilder private var details: some View {
        switch page {
        case .loading: ProgressView().accessibilityLabel("Cargando Blanked")
        case .welcome: EmptyView()
        case .permission: paragraphs(permissionCopy)
        case .requesting: paragraphs([["un momento."], ["esperando permiso", "de tiempo de uso."]])
        case .denied: paragraphs([["falta dar acceso."], ["blanked necesita tiempo", "de uso para bloquear apps."]])
        case .revoked: paragraphs([["tiempo de uso", "perdió el acceso."], ["para volver a bloquear,", "da permiso a blanked."]])
        case .updated:
            if hasSelectedApps {
                paragraphs([["blanked tiene otra cara."], ["tu selección sigue aquí.", "puedes seguir con lo tuyo."]])
            } else {
                paragraphs([["blanked tiene otra cara."], ["elige qué apps quieres", "dejar fuera."]])
            }
        case .selectionUnavailable: paragraphs([["elige tus apps de nuevo."], ["tu selección anterior", "ya no se puede usar."]])
        case .home:
            if hasSelectedApps {
                paragraphs([["una cosa a la vez.", "tú haces la tuya."], [selectionLabel + " en tu lista"]])
            } else {
                paragraphs([["pon fuera de alcance", "las apps que te distraen."]])
            }
        case .duration: durationChoices
        case .starting: paragraphs([["un momento."], ["poniendo las apps", "fuera de alcance."]])
        case .active:
            let count = previewPage == .active ? 3 : protection.activeCount
            let countLabel = count == 1 ? "1 elemento bloqueado." : "\(count) elementos bloqueados."
            paragraphs([[countLabel, "sigue con lo tuyo."]])
        case .confirmEnd: paragraphs([["¿terminar la sesión?"], ["las apps volverán", "a estar disponibles."]])
        case .completed: paragraphs([["se acabó el tiempo."], ["tus apps vuelven", "a estar disponibles."]])
        case .ended: paragraphs([["sesión terminada."], ["tus apps ya están", "disponibles."]])
        case .error: paragraphs([["el bloqueo no empezó."], ["tus apps siguen libres.", "puedes probar otra vez."]])
        case .settings: settings
        case .appearance: appearance
        }
    }

    private var selectionLabel: String { selectedCount == 1 ? "1 elemento" : "\(selectedCount) elementos" }

    @ViewBuilder private var footer: some View {
        switch page {
        case .welcome: EmptyView()
        case .permission, .revoked: drawnButton("dar acceso", id: "blanked-permission") { requestAccess() }
        case .denied:
            VStack(spacing: 9) {
                drawnButton("intentar otra vez", id: "blanked-retry-permission", width: 204) { requestAccess() }
                quietButton("abrir ajustes de iOS", id: "blanked-ios-settings") {
                    if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
                }
                quietButton("ahora no", id: "blanked-skip-permission") {
                    protection.acknowledgeIntroduction()
                    go(.home)
                }
            }
        case .updated:
            drawnButton("seguir", id: "blanked-updated") {
                protection.acknowledgeIntroduction()
                go(.home)
            }
        case .selectionUnavailable:
            drawnButton("elegir apps", id: "blanked-select-apps") { openPicker() }
        case .home: homeDock
        case .duration: drawnButton("bloquear", id: "blanked-block") { start() }
        case .active: quietButton("terminar", id: "blanked-end") { go(.confirmEnd) }
        case .confirmEnd:
            VStack(spacing: 9) {
                drawnButton("terminar", id: "blanked-confirm-end") {
                    protection.endManually()
                    feedback()
                    go(.ended)
                }
                quietButton("seguir en foco", id: "blanked-continue") { go(.active) }
            }
        case .completed, .ended:
            drawnButton("volver", id: "blanked-return") {
                protection.acknowledgeCompletion()
                go(.home)
            }
        case .error: drawnButton("volver a probar", id: "blanked-retry", width: 188) { go(.duration) }
        case .settings:
            Link("Grug Hand · Jip van der Velde y Michel Elings", destination: URL(string: "https://handdrawn.software")!)
                .font(.footnote)
                .frame(minHeight: 44)
        default: EmptyView()
        }
    }

    private var homeDock: some View {
        HStack {
            if hasSelectedApps {
                dockButton("tus apps", icon: "stone", id: "blanked-select-apps") { openPicker() }
                Spacer(minLength: 8)
                drawnButton("empezar", id: "blanked-start", width: 93, height: 98, size: 20) { go(.duration) }
                Spacer(minLength: 8)
                dockButton("color", icon: "sun", id: "blanked-appearance") { go(.appearance) }
            } else {
                Spacer()
                drawnButton("elegir", id: "blanked-select-apps", width: 86, height: 98, size: 20) { openPicker() }
                Spacer()
            }
        }
        .frame(maxWidth: 338)
    }

    private var activeTimer: some View {
        VStack(spacing: 11) {
            symbol("stone", width: 62, height: 46)
            if let end = protection.endsAt ?? (previewPage == .active ? Date.now.addingTimeInterval(1499) : nil) {
                TimelineView(.periodic(from: .now, by: 1)) { context in
                    let seconds = max(0, Int(ceil(end.timeIntervalSince(context.date))))
                    let label = "\(seconds / 60):" + String(format: "%02d", seconds % 60)
                    Text(label)
                        .font(BlankedArtwork.font(63))
                        .monospacedDigit()
                        .accessibilityLabel("Tiempo restante")
                        .accessibilityValue("\(seconds / 60) minutos y \(seconds % 60) segundos")
                }
                ink("queda", size: 22)
            } else {
                ink("en foco", size: 47)
                ink("hasta que tú termines", size: 22)
            }
        }
    }

    private var durationChoices: some View {
        VStack(alignment: .leading, spacing: 14) {
            ink("¿cuánto tiempo?", size: 31)
                .accessibilityAddTraits(.isHeader)
            ForEach(Duration.allCases, id: \.self) { option in
                row(option.label, trailing: duration == option ? "✓" : "", id: "blanked-duration-" + option.rawValue) {
                    duration = option
                }
                .accessibilityAddTraits(duration == option ? [.isSelected] : [])
            }
        }
    }

    private var settings: some View {
        VStack(alignment: .leading, spacing: 14) {
            ink("ajustes", size: 31).accessibilityAddTraits(.isHeader)
            row("tus apps", trailing: "\(selectedCount)", id: "blanked-edit-selection") { openPicker() }
            row("tiempo de uso", trailing: "›", id: "blanked-check-permission") {
                if protection.hasAccess, let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
                else { go(protection.wasAuthorized ? .revoked : .permission) }
            }
            row("apariencia", trailing: "›", id: "blanked-settings-appearance") { go(.appearance) }
        }
    }

    private var appearance: some View {
        VStack(alignment: .leading, spacing: 23) {
            ink("apariencia", size: 31).accessibilityAddTraits(.isHeader)
            HStack(spacing: 15) {
                ForEach(Theme.allCases, id: \.self) { choice in
                    Button { theme = choice } label: {
                        Circle().fill(choice.background)
                            .overlay { Circle().strokeBorder(theme.ink, lineWidth: 1) }
                            .frame(width: 46, height: 46)
                            .padding(3)
                            .overlay { Circle().strokeBorder(theme == choice ? theme.ink : .clear, lineWidth: 1) }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(choice.name)
                    .accessibilityAddTraits(theme == choice ? [.isSelected] : [])
                }
            }
            ink("elige el color de blanked.", size: 22)
        }
    }

    private var picker: some View {
        NavigationStack {
            FamilyActivityPicker(selection: $draft)
                .navigationTitle("Elegir actividad")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancelar") { showingPicker = false }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("OK") {
                            if protection.saveSelection(draft) {
                                showingPicker = false
                                if page == .selectionUnavailable {
                                    protection.acknowledgeIntroduction()
                                    go(.home)
                                }
                            } else {
                                showingPicker = false
                                pickerFailure = true
                            }
                        }
                    }
                }
        }
        .preferredColorScheme(.dark)
    }

    private func paragraphs(_ blocks: [[String]]) -> some View {
        VStack(alignment: .leading, spacing: 22) {
            ForEach(Array(blocks.enumerated()), id: \.offset) { index, lines in
                if typeSize.isAccessibilitySize {
                    Text(lines.joined(separator: " ")).font(.body)
                } else {
                    BlankedInkText(lines: lines, size: 27, color: theme.ink,
                                   delay: 0.08 + Double(index) * 0.285, animate: animateEntrance)
                }
            }
        }
    }

    private func ink(_ value: String, size: CGFloat, animated: Bool = true) -> some View {
        ink([value], size: size, animated: animated)
    }

    @ViewBuilder private func ink(_ lines: [String], size: CGFloat, animated: Bool = true) -> some View {
        if typeSize.isAccessibilitySize {
            Text(lines.joined(separator: " ")).font(.body)
        } else {
            BlankedInkText(lines: lines, size: size, color: theme.ink, animate: animated && animateEntrance)
        }
    }

    private func symbol(_ name: String, width: CGFloat, height: CGFloat,
                        thickness: CGFloat = 1.5, animated: Bool = true) -> some View {
        BlankedInkSymbol(name: name, width: width, height: height, color: theme.ink,
                         thickness: thickness, animate: animated && animateEntrance)
    }

    private func drawnButton(_ label: String, id: String, width: CGFloat = 164, height: CGFloat = 75,
                             size: CGFloat = 24, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            if typeSize.isAccessibilitySize {
                Text(label).font(.body).padding(10).frame(minHeight: 44)
                    .overlay { Capsule().strokeBorder(theme.ink, lineWidth: 1) }
            } else {
                ZStack {
                    BlankedInkSymbol(name: "button", width: width, height: height, color: theme.ink,
                                     delay: 0.30, strokeDuration: 0.46,
                                     stretched: true, thickness: 1.45, animate: animateEntrance)
                    BlankedInkText(lines: [label], size: size, color: theme.ink, alignment: .center,
                                   delay: 0.415, animate: animateEntrance)
                }
                .frame(width: width, height: height)
                .contentShape(Rectangle())
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityIdentifier(id)
    }

    private func quietButton(_ label: String, id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label)
                .font(BlankedArtwork.font(23))
                .frame(minWidth: 44, minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier(id)
    }

    private func dockButton(_ title: String, icon: String, id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 4) {
                symbol(icon, width: 28, height: 23)
                Text(title).font(BlankedArtwork.font(19))
            }
            .frame(minWidth: 70, minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier(id)
    }

    private func row(_ title: String, trailing: String, id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                Text(title)
                Spacer()
                Text(trailing).accessibilityHidden(true)
            }
            .font(BlankedArtwork.font(24))
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .overlay(alignment: .bottom) {
            Rectangle().fill(theme.ink.opacity(0.26)).frame(height: 1).allowsHitTesting(false)
        }
        .accessibilityIdentifier(id)
    }

    private func go(_ target: Page) {
        guard page != target else { return }
        animateEntrance = !reduceMotion
        page = target
    }

    private func openPicker() {
        guard protection.hasAccess else {
            go(protection.wasAuthorized ? .revoked : .permission)
            return
        }
        draft = protection.selection
        showingPicker = true
    }

    private func requestAccess() {
        guard authorizationTask == nil else { return }
        go(.requesting)
        authorizationTask = Task { @MainActor in
            defer { authorizationTask = nil }
            if await protection.requestAccess() {
                protection.acknowledgeIntroduction()
                if protection.needsNewSelection {
                    go(.selectionUnavailable)
                } else {
                    go(.home)
                    if protection.selectionCount == 0 { openPicker() }
                }
            } else {
                go(.denied)
            }
        }
    }

    private func start() {
        go(.starting)
        Task { @MainActor in
            // Let SwiftUI commit the busy state before calling DeviceActivity.
            await Task.yield()
            switch protection.start(minutes: duration.minutes) {
            case .started: feedback(); go(.active)
            case .permissionRequired: go(.revoked)
            case .emptySelection: go(.home)
            case .couldNotSchedule: go(.error)
            }
        }
    }

    private func feedback() {
        guard !reduceMotion else { return }
        UIImpactFeedbackGenerator(style: .soft).impactOccurred(intensity: 0.65)
    }

    private func playWritingHaptics(_ blocks: [[String]]) async {
        let generator = UIImpactFeedbackGenerator(style: .soft)
        generator.prepare()
        for word in blocks.flatMap({ $0 }).joined(separator: " ").split(separator: " ") {
            let time = max(0.065, Double(word.count) * 0.019)
            try? await Task.sleep(nanoseconds: UInt64(time * 1_000_000_000))
            guard !Task.isCancelled, scenePhase == .active else { return }
            generator.impactOccurred(intensity: 0.32)
        }
    }
}
