using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace KuwaitCompanyAtlas
{
    internal static class Program
    {
        [STAThread]
        private static int Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            bool smokeTest = Array.IndexOf(args, "--smoke-test") != -1;
            using (var window = new AtlasWindow(smokeTest))
            {
                Application.Run(window);
                return window.ExitCode;
            }
        }
    }

    internal sealed class AtlasWindow : Form
    {
        private const string AppHost = "atlas.example";
        private const string StartPage = "https://" + AppHost + "/index.html?desktop=1";
        private const string RuntimeUrl = "https://developer.microsoft.com/microsoft-edge/webview2/#download";
        private readonly WebView2 webView = new WebView2 { Dock = DockStyle.Fill };
        private readonly bool smokeTest;
        private readonly Timer timeout = new Timer { Interval = 60000 };

        public int ExitCode { get; private set; }

        public AtlasWindow(bool smokeTest)
        {
            this.smokeTest = smokeTest;
            ExitCode = smokeTest ? 1 : 0;
            Text = "Kuwait Company Atlas";
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(1200, 820);
            MinimumSize = new Size(400, 480);
            BackColor = Color.FromArgb(248, 248, 245);
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            Controls.Add(webView);
            Shown += async (sender, e) => await OpenDashboard();
            timeout.Tick += (sender, e) => FinishTest(false);
        }

        private async Task OpenDashboard()
        {
            try
            {
                if (smokeTest)
                    timeout.Start();

                var assets = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "site");
                if (!File.Exists(Path.Combine(assets, "index.html")))
                    throw new FileNotFoundException("Extract the entire ZIP to one folder, then open Kuwait Company Atlas.exe.");

                var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Kuwait Company Atlas", "WebView2");
                var environment = await CoreWebView2Environment.CreateAsync(null, profile);
                await webView.EnsureCoreWebView2Async(environment);
                var core = webView.CoreWebView2;
                core.Settings.AreHostObjectsAllowed = false;
                core.Settings.IsWebMessageEnabled = false;
                core.Settings.AreDevToolsEnabled = false;
                core.SetVirtualHostNameToFolderMapping(AppHost, assets, CoreWebView2HostResourceAccessKind.Deny);
                core.NavigationStarting += (sender, e) =>
                {
                    if (IsLocalPage(e.Uri)) return;
                    e.Cancel = true;
                    if (e.IsUserInitiated) OpenWebsite(e.Uri);
                };
                core.NewWindowRequested += (sender, e) =>
                {
                    e.Handled = true;
                    if (e.IsUserInitiated) OpenWebsite(e.Uri);
                };
                core.PermissionRequested += (sender, e) =>
                {
                    e.State = CoreWebView2PermissionState.Deny;
                };
                if (smokeTest)
                    core.NavigationCompleted += async (sender, e) =>
                    {
                        try
                        {
                            var result = e.IsSuccess && await core.ExecuteScriptAsync(
                                "Boolean(location.protocol === 'https:' && location.search.includes('desktop=1') && " +
                                "document.getElementById('heroValue')?.textContent.trim() && " +
                                "document.getElementById('propertyImage')?.naturalWidth > 0)") == "true";
                            FinishTest(result);
                        }
                        catch { FinishTest(false); }
                    };
                core.Navigate(StartPage);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                if (!smokeTest && MessageBox.Show(this,
                    "Microsoft Edge WebView2 Runtime is required. Open Microsoft's download page?",
                    Text, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                    OpenWebsite(RuntimeUrl);
                ExitCode = 1;
                Close();
            }
            catch (Exception ex)
            {
                if (!smokeTest)
                    MessageBox.Show(this, ex.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
                ExitCode = 1;
                Close();
            }
        }

        private static bool IsLocalPage(string address)
        {
            return Uri.TryCreate(address, UriKind.Absolute, out var uri) &&
                uri.Scheme == Uri.UriSchemeHttps && uri.Host == AppHost && uri.IsDefaultPort &&
                uri.UserInfo.Length == 0 && (uri.AbsolutePath == "/index.html" || uri.AbsolutePath == "/");
        }

        private void OpenWebsite(string address)
        {
            if (!Uri.TryCreate(address, UriKind.Absolute, out var uri) ||
                uri.Scheme != Uri.UriSchemeHttps || uri.UserInfo.Length != 0 || uri.Host == AppHost)
                return;
            try
            {
                Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true });
            }
            catch (Exception ex)
            {
                if (!smokeTest)
                    MessageBox.Show(this, ex.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
        }

        private void FinishTest(bool passed)
        {
            timeout.Stop();
            ExitCode = passed ? 0 : 1;
            Close();
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing) timeout.Dispose();
            base.Dispose(disposing);
        }
    }
}
