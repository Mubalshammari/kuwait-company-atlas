import AppKit
import Foundation
import WebKit

// LaunchServices apps have their own standard streams. The build harness also
// receives an atomic result file, independent of the app's exit status.
private let smokeFlag = CommandLine.arguments.firstIndex(of: "--smoke-test")
private let smokeResult: URL? = smokeFlag.flatMap { i in
    guard CommandLine.arguments.indices.contains(i + 1) else { return nil }
    return URL(fileURLWithPath: CommandLine.arguments[i + 1])
}

private func smokeStage(_ message: String) {
    if smokeFlag != nil {
        FileHandle.standardError.write(Data(("[atlas-smoke] " + message + "\n").utf8))
    }
}

private func finishSmoke(_ success: Bool, _ message: String) -> Never {
    smokeStage(message)
    let outcome = (success ? "PASS " : "FAIL ") + message + "\n"
    if let file = smokeResult {
        do { try outcome.write(to: file, atomically: true, encoding: .utf8) }
        catch { smokeStage("Could not write the test result: " + error.localizedDescription); exit(EXIT_FAILURE) }
    }
    exit(success ? EXIT_SUCCESS : EXIT_FAILURE)
}

final class AtlasApp: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate,
    WKScriptMessageHandlerWithReply {
    private let name = "Kuwait Company Atlas"
    private let isSmokeTest = smokeFlag != nil
    private var window: NSWindow!
    private var report: WKWebView!
    private var entryURL: URL!

    func applicationDidFinishLaunching(_ notification: Notification) {
        smokeStage("Application delegate started")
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
        smokeStage("Creating WebKit view")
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
        smokeStage("Loading bundled index.html")
        report.loadFileURL(components.url!, allowingReadAccessTo: site)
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
        return url.resolvingSymlinksInPath().standardizedFileURL.path == entryURL.resolvingSymlinksInPath().standardizedFileURL.path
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
        if isSmokeTest { smokeStage("Navigation policy: " + (action.request.url?.absoluteString ?? "(no URL)")) }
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
            finishSmoke(false, description)
        }
        let alert = NSAlert()
        alert.messageText = "Unable to open the dashboard"
        alert.informativeText = description
        alert.runModal()
        NSApp.terminate(nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard isSmokeTest else { return }
        smokeStage("Page loaded; exercising local dashboard")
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
            finishSmoke(true, "Mac offline WebKit smoke check passed.")
        }
    }
}

smokeStage("Process launched")
if let result = smokeResult {
    try? String(ProcessInfo.processInfo.processIdentifier).write(
        to: result.appendingPathExtension("pid"), atomically: true, encoding: .utf8
    )
    DispatchQueue.global(qos: .utility).asyncAfter(deadline: .now() + 60) {
        finishSmoke(false, "WebKit smoke check exceeded 60 seconds.")
    }
}
let app = NSApplication.shared
let delegate = AtlasApp()
app.setActivationPolicy(.regular)
withExtendedLifetime(delegate) {
    app.delegate = delegate
    smokeStage("Starting AppKit event loop")
    app.run()
}
