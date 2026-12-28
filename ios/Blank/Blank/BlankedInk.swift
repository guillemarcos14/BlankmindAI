import CoreText
import SwiftUI
import UIKit

private struct GrugDrawing: Decodable {
    struct Metrics: Decodable {
        let baselineY, boundsHeight, boundsWidth, boundsX, boundsY, xHeightY: Double
    }
    struct Point: Decodable { let x, y: CGFloat }
    struct Stroke: Decodable { let points: [Point] }
    let key: String
    let variationIndex: Int
    let canvasWidth, canvasHeight: Double
    let metrics: Metrics
    let strokes: [Stroke]

    var bounds: CGRect {
        CGRect(x: metrics.boundsX * canvasWidth, y: metrics.boundsY * canvasHeight,
               width: metrics.boundsWidth * canvasWidth, height: metrics.boundsHeight * canvasHeight)
    }

    var baseline: CGFloat { metrics.baselineY * canvasHeight }
    var xHeight: CGFloat { (metrics.baselineY - metrics.xHeightY) * canvasHeight }

    func paths(transform: CGAffineTransform) -> [Path] {
        let bounds = bounds
        return strokes.compactMap { stroke in
            let points = stroke.points.map {
                CGPoint(x: $0.x * canvasWidth - bounds.minX, y: $0.y * canvasHeight - bounds.minY)
                    .applying(transform)
            }
            guard let first = points.first else { return nil }
            var path = Path()
            path.move(to: first)
            if points.count == 1 { path.addLine(to: CGPoint(x: first.x + 0.1, y: first.y)) }
            for point in points.dropFirst() { path.addLine(to: point) }
            return path
        }
    }
}

private struct GrugFile: Decodable { let glyphs: [GrugDrawing] }

enum BlankedArtwork {
    static func resource(_ name: String, extension ext: String, bundle: Bundle = .main) -> URL? {
        bundle.url(forResource: name, withExtension: ext, subdirectory: "GrugArtwork")
    }

    fileprivate static let glyphs: [String: GrugDrawing] = {
        guard let url = resource("GrugStrokes", extension: "json"),
              let data = try? Data(contentsOf: url),
              let project = try? JSONDecoder().decode(GrugFile.self, from: data) else { return [:] }
        return Dictionary(grouping: project.glyphs, by: \.key).compactMapValues {
            $0.min { $0.variationIndex < $1.variationIndex }
        }
    }()

    static let fontName: String? = {
        guard let url = resource("GrugHand-Regular", extension: "ttf"),
              let provider = CGDataProvider(url: url as CFURL), let font = CGFont(provider),
              let name = font.postScriptName else { return nil }
        CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        return name as String
    }()

    static func font(_ size: CGFloat) -> Font {
        if let fontName { return .custom(fontName, fixedSize: size) }
        return .system(size: size, design: .monospaced)
    }
}

private struct InkSegment {
    let path: Path
    let begins: TimeInterval
    let duration: TimeInterval
    let thickness: CGFloat
}

private struct InkCanvas: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let segments: [InkSegment]
    let color: Color
    let animate: Bool
    @State private var started = Date()
    @State private var finished = false

    private var duration: TimeInterval {
        segments.map { $0.begins + $0.duration }.max() ?? 0
    }

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30,
                                paused: finished || reduceMotion || !animate)) { timeline in
            Canvas { context, _ in
                let elapsed = finished || reduceMotion || !animate ? duration : timeline.date.timeIntervalSince(started)
                for segment in segments where elapsed >= segment.begins {
                    let progress = min(1, (elapsed - segment.begins) / segment.duration)
                    let path = progress < 1 ? segment.path.trimmedPath(from: 0, to: CGFloat(progress)) : segment.path
                    context.stroke(path, with: .color(color),
                                   style: StrokeStyle(lineWidth: segment.thickness, lineCap: .round, lineJoin: .round))
                }
            }
        }
        .task {
            guard animate, !reduceMotion else { return }
            started = .now
            finished = false
            try? await Task.sleep(nanoseconds: UInt64((duration + 0.05) * 1_000_000_000))
            if !Task.isCancelled { finished = true }
        }
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }
}

struct BlankedInkText: View {
    let lines: [String]
    let size: CGFloat
    let color: Color
    var alignment: HorizontalAlignment = .leading
    var delay: TimeInterval = 0.06
    var animate = true
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        VStack(alignment: alignment, spacing: 4) {
            ForEach(Array(lines.enumerated()), id: \.offset) { index, text in
                let plan = linePlan(text, index: index)
                if plan.segments.isEmpty {
                    Text(text).font(BlankedArtwork.font(size)).foregroundStyle(color)
                } else {
                    InkCanvas(segments: plan.segments, color: color, animate: animate && !reduceMotion)
                        .frame(width: plan.width, height: size * 1.14)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(lines.joined(separator: " "))
    }

    private func linePlan(_ text: String, index: Int) -> (segments: [InkSegment], width: CGFloat) {
        var segments: [InkSegment] = []
        var cursor: CGFloat = 2
        let baseline = size * 0.81
        let thickness = size * 0.059
        var begins = delay + lines.prefix(index).reduce(0.0) { $0 + Double($1.count) * 0.019 + 0.012 }

        for scalar in text.lowercased().map({ String($0).decomposedStringWithCanonicalMapping }) {
            if scalar == " " {
                cursor += size * 0.29
                begins += 0.008
                continue
            }
            let characters = Array(scalar.unicodeScalars)
            guard let code = characters.first else { continue }
            let inverted = code == "¿" || code == "¡"
            let key = code == "·" ? "." : code == "¿" ? "?" : code == "¡" ? "!" : String(code)
            guard let glyph = BlankedArtwork.glyphs[key], glyph.xHeight > 0 else {
                return ([], 0)
            }
            let scale = size * 0.53 / glyph.xHeight
            let transform = inverted
                ? CGAffineTransform(a: -scale, b: 0, c: 0, d: -scale,
                                    tx: cursor + glyph.bounds.width * scale, ty: baseline + size * 0.13)
                : CGAffineTransform(a: scale, b: 0, c: 0, d: scale, tx: cursor,
                                    ty: baseline - glyph.baseline * scale)
            let paths = glyph.paths(transform: transform)
            let duration = min(0.024, max(0.012, Double(glyph.bounds.width) / 13_000))
            let perStroke = duration / Double(max(1, paths.count))
            for (index, path) in paths.enumerated() {
                segments.append(InkSegment(path: path, begins: begins + Double(index) * perStroke,
                                           duration: perStroke, thickness: thickness))
            }
            if characters.count > 1 {
                let x = cursor + glyph.bounds.width * scale / 2
                let y = baseline - size * 0.64
                if let path = accent(for: characters[1], x: x, y: y) {
                    segments.append(InkSegment(path: path, begins: begins + duration, duration: 0.013,
                                               thickness: thickness))
                }
            }
            cursor += glyph.bounds.width * scale + size * 0.058
            begins += duration + 0.002
        }
        return (segments, cursor + 2)
    }

    private func accent(for mark: Unicode.Scalar, x: CGFloat, y: CGFloat) -> Path? {
        var path = Path()
        switch mark.value {
        case 0x301:
            path.move(to: CGPoint(x: x - 2, y: y))
            path.addLine(to: CGPoint(x: x + 3, y: y - 4))
        case 0x303:
            path.move(to: CGPoint(x: x - 4, y: y))
            path.addCurve(to: CGPoint(x: x + 4, y: y - 1), control1: CGPoint(x: x - 1, y: y - 4),
                          control2: CGPoint(x: x + 1, y: y + 3))
        case 0x308:
            for delta in [CGFloat(-3), CGFloat(3)] {
                path.move(to: CGPoint(x: x + delta, y: y))
                path.addLine(to: CGPoint(x: x + delta + 0.15, y: y))
            }
        default: return nil
        }
        return path
    }
}

struct BlankedInkSymbol: View {
    let name: String
    let width: CGFloat
    let height: CGFloat
    let color: Color
    var delay: TimeInterval = 0.065
    var strokeDuration: TimeInterval = 0.185
    var stretched = false
    var thickness: CGFloat = 1.5
    var animate = true

    var body: some View {
        InkCanvas(segments: segments, color: color, animate: animate)
            .frame(width: width, height: height)
    }

    private var segments: [InkSegment] {
        guard let glyph = BlankedArtwork.glyphs["." + name],
              glyph.bounds.width > 0, glyph.bounds.height > 0 else { return [] }
        let sx = (width - 4) / glyph.bounds.width
        let sy = (height - 4) / glyph.bounds.height
        let scaleX = stretched ? sx : min(sx, sy)
        let scaleY = stretched ? sy : min(sx, sy)
        let transform = CGAffineTransform(a: scaleX, b: 0, c: 0, d: scaleY,
            tx: (width - glyph.bounds.width * scaleX) / 2,
            ty: (height - glyph.bounds.height * scaleY) / 2)
        return glyph.paths(transform: transform).enumerated().map { index, path in
            InkSegment(path: path, begins: delay + Double(index) * 0.036,
                       duration: strokeDuration, thickness: thickness)
        }
    }
}