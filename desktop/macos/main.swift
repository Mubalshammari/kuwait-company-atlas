import AppKit
import Foundation
import WebKit

final class AtlasApp: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate,
    WKScriptMessageHandlerWithReply {
    private let name = "Kuwait Company Atlas"
    private let isSmokeTest = CommandLine.arguments.contains("--smoke-test")
    private var window: NSWindow!
    private var report: WKWebView!
    private var entryURL: URL!

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let resources = Bundle.main.resourceURL else {
            fail("The dashboard resources could not be found.")
            return
        }
        let site = resources.appendingPathComponent("Site", isDirectory: true)
        entryURL = site.appendingPathComponent("index.html")
        guard FileManager.default.fileExists(atPath: entryURL.path) else {
            fail("The dashboard is missing from this copy of the app.")
            return
        }

        let configuration = WKWebViewConfiguration()
        if isSmokeTest { configuration.websiteDataStore = .nonPersistent() }
        configuration.userContentController.addScriptMessageHandler(
            self, contentWorld: .page, name: "atlasCopy"
        )
        report = WKWebView(frame: .zero, configuration: configuration)
        report.navigationDelegate = self
        report.uiDelegate = self

        makeMenu()
        let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280, height: 800)
        let size = NSSize(width: min(1280, screen.width * 0.92), height: min(850, screen.height * 0.88))
        window = NSWindow(contentRect: NSRect(origin: .zero, size: size),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = name
        window.contentMinSize = NSSize(width: 375, height: 360)
        window.isReleasedWhenClosed = false
        window.collectionBehavior = [.fullScreenPrimary]
        window.contentView = report
        window.center()
        window.makeKeyAndOrderFront(nil)
        if !isSmokeTest { NSApp.activate(ignoringOtherApps: true) }

        var components = URLComponents(url: entryURL, resolvingAgainstBaseURL: false)!
        components.queryItems = [URLQueryItem(name: "desktop", value: "1")]
        report.loadFileURL(components.url!, allowingReadAccessTo: site)

        if isSmokeTest {
            DispatchQueue.main.asyncAfter(deadline: .now() + 45) {
                self.fail("Timed out while testing the packaged dashboard.")
            }
        }
    }

    private func makeMenu() {
        let menu = NSMenu()
        let appItem = NSMenuItem()
        let appMenu = NSMenu(title: name)
        appMenu.addItem(withTitle: "About " + name,
                        action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Hide " + name, action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(withTitle: "Quit " + name, action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu
        menu.addItem(appItem)

        let editItem = NSMenuItem()
        let edit = NSMenu(title: "Edit")
        edit.addItem(withTitle: "Copy", action: NSSelectorFromString("copy:"), keyEquivalent: "c")
        edit.addItem(withTitle: "Select All", action: NSSelectorFromString("selectAll:"), keyEquivalent: "a")
        editItem.submenu = edit
        menu.addItem(editItem)

        let windowItem = NSMenuItem()
        let windows = NSMenu(title: "Window")
        windows.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windows.addItem(withTitle: "Zoom", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
        let fullScreen = windows.addItem(withTitle: "Toggle Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)),
                                         keyEquivalent: "f")
        fullScreen.keyEquivalentModifierMask = [.control, .command]
        windowItem.submenu = windows
        menu.addItem(windowItem)
        NSApp.mainMenu = menu
        NSApp.windowsMenu = windows
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    private func isBundledPage(_ url: URL?) -> Bool {
        guard let url, url.isFileURL else { return false }
        return url.standardizedFileURL.path == entryURL.standardizedFileURL.path
    }

    private func externalTarget(for action: WKNavigationAction) -> URL? {
        guard action.navigationType == .linkActivated, action.sourceFrame.isMainFrame,
              isBundledPage(action.sourceFrame.request.url),
              let url = action.request.url, url.scheme?.lowercased() == "https", url.host != nil,
              url.user == nil, url.password == nil else { return nil }
        return url
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if isBundledPage(action.request.url), action.targetFrame?.isMainFrame == true {
            decisionHandler(.allow)
        } else if let url = externalTarget(for: action) {
            if action.targetFrame == nil {
                // WebKit passes new-window links to createWebViewWith after this decision.
                decisionHandler(.allow)
            } else {
                decisionHandler(.cancel)
                NSWorkspace.shared.open(url)
            }
        } else {
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = externalTarget(for: action) { NSWorkspace.shared.open(url) }
        return nil
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, isBundledPage(message.frameInfo.request.url),
              let text = message.body as? String, text.utf8.count < 4096, let url = URL(string: text),
              url.scheme == "https", url.host?.lowercased() == "mubalshammari.github.io",
              url.port == nil, url.user == nil, url.password == nil,
              url.path == "/kuwait-company-atlas" || url.path == "/kuwait-company-atlas/" else {
            replyHandler(nil, "Invalid dashboard link.")
            return
        }
        let clipboard = NSPasteboard.general
        clipboard.clearContents()
        if clipboard.setString(text, forType: .string) {
            replyHandler(true, nil)
        } else {
            replyHandler(nil, "The link could not be copied.")
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { fail(error.localizedDescription) }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { fail(error.localizedDescription) }
    }

    private func fail(_ description: String) {
        if isSmokeTest {
            FileHandle.standardError.write(Data(("Atlas smoke check: " + description + "\n").utf8))
            exit(EXIT_FAILURE)
        }
        let alert = NSAlert()
        alert.messageText = "Unable to open the dashboard"
        alert.informativeText = description
        alert.runModal()
        NSApp.terminate(nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard isSmokeTest else { return }
        // Exercise the shipping JS, bundled image, dashboard controls and WebKit dialog.
        let smoke = """
        (() => {
            const byId = id => document.getElementById(id);
            if (new URL(location.href).searchParams.get('desktop') !== '1') return 'Missing desktop mode';
            if (!byId('propertyImage').naturalWidth || !byId('heroValue').innerText.trim()) return 'Missing assets or data';
            if (byId('period').options.length < 2) return 'Missing comparison periods';
            const before = document.documentElement.lang;
            byId('language').click();
            if (document.documentElement.lang === before) return 'Language switch failed';
            byId('meetingButton').click();
            if (!byId('meetingDialog').open) return 'Meeting view failed';
            byId('meetingDialog').close();
            return 'passed';
        })()
        """
        webView.evaluateJavaScript(smoke) { value, error in
            guard error == nil, value as? String == "passed" else {
                self.fail(error?.localizedDescription ?? (value as? String ?? "Unexpected result."))
                return
            }
            FileHandle.standardOutput.write(Data("Mac offline WebKit smoke check passed.\n".utf8))
            exit(EXIT_SUCCESS)
        }
    }
}

let app = NSApplication.shared
let delegate = AtlasApp()
app.setActivationPolicy(.regular)
app.delegate = delegate
app.run()
