import SwiftUI
import WebKit

@main
struct BlankedDesktopApp: App {
    var body: some Scene {
        WindowGroup {
            DesktopView()
                .ignoresSafeArea(.container)
        }
    }
}

private struct DesktopView: UIViewRepresentable {
    private static let desktopURL = URL(string: "http://127.0.0.1:4173/desktop")!

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        let browser = WKWebView(frame: .zero, configuration: configuration)
        browser.isOpaque = false
        browser.backgroundColor = .black
        browser.underPageBackgroundColor = .black
        browser.scrollView.contentInsetAdjustmentBehavior = .never
        browser.navigationDelegate = context.coordinator
        browser.uiDelegate = context.coordinator
        browser.load(URLRequest(url: Self.desktopURL))
        return browser
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        func webView(
            _ webView: WKWebView,
            decidePolicyFor action: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = action.request.url else {
                decisionHandler(.cancel)
                return
            }
            if url.absoluteString == "about:blank" {
                decisionHandler(.allow)
            } else if url.scheme == "http", url.host == "127.0.0.1", url.port == 4173 {
                decisionHandler(.allow)
            } else if action.navigationType == .linkActivated, url.scheme == "https" {
                decisionHandler(.cancel)
                UIApplication.shared.open(url)
            } else {
                decisionHandler(.cancel)
            }
        }

        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for action: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            if action.targetFrame == nil {
                webView.load(action.request)
            }
            return nil
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            guard (error as NSError).code != NSURLErrorCancelled else { return }
            webView.loadHTMLString("""
            <!doctype html>
            <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
            <style>
            html { color-scheme: dark; }
            body { font: 1rem system-ui; margin: 0;
                   padding: calc(env(safe-area-inset-top) + 2rem) 2rem
                            calc(env(safe-area-inset-bottom) + 2rem); }
            a { display: inline-block; padding: 12px 0; }
            </style>
            <h1>Blanked</h1>
            <p>El servidor del escritorio no está disponible en este Mac.</p>
            <a href="\(DesktopView.desktopURL.absoluteString)">Volver a intentar</a>
            """, baseURL: nil)
        }
    }
}
