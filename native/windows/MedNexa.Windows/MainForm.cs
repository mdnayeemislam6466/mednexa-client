using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MedNexa;

public sealed class MainForm : Form
{
    private const string AppName = "MedNexa";
    private const string HomeUrl = "https://mednexa-client.vercel.app/";
    private const string HomeHost = "mednexa-client.vercel.app";
    private const string WebViewRuntimeUrl = "https://go.microsoft.com/fwlink/p/?LinkId=2124703";

    private readonly WebView2 _webView = new()
    {
        Dock = DockStyle.Fill,
        DefaultBackgroundColor = Color.FromArgb(11, 37, 69),
    };

    public MainForm()
    {
        Text = AppName;
        Width = 1280;
        Height = 820;
        MinimumSize = new Size(390, 600);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(11, 37, 69);

        try
        {
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        }
        catch
        {
            // The executable icon is optional if Windows cannot read it.
        }

        Controls.Add(_webView);
        Load += async (_, _) => await InitializeWebViewAsync();
        KeyPreview = true;
        KeyDown += OnKeyDown;
    }

    private async Task InitializeWebViewAsync()
    {
        try
        {
            var userDataFolder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "MedNexa",
                "WebView2");
            Directory.CreateDirectory(userDataFolder);

            var environment = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
            await _webView.EnsureCoreWebView2Async(environment);

            var core = _webView.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.AreDefaultContextMenusEnabled = true;
            core.Settings.IsPasswordAutosaveEnabled = true;
            core.Settings.IsGeneralAutofillEnabled = true;
            core.DocumentTitleChanged += (_, _) =>
                Text = string.IsNullOrWhiteSpace(core.DocumentTitle) ? AppName : core.DocumentTitle;
            core.NewWindowRequested += OnNewWindowRequested;
            core.DownloadStarting += OnDownloadStarting;
            core.NavigationCompleted += OnNavigationCompleted;
            core.WebMessageReceived += OnWebMessageReceived;
            core.Navigate(HomeUrl);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowWebViewInstallPrompt();
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                this,
                $"MedNexa could not start its browser engine.\n\n{ex.Message}",
                AppName,
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
        }
    }

    private void OnNewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var uri) && IsMedNexaHost(uri.Host))
            _webView.CoreWebView2?.Navigate(uri.AbsoluteUri);
        else
            OpenExternal(e.Uri);
    }

    private void OnDownloadStarting(object? sender, CoreWebView2DownloadStartingEventArgs e)
    {
        var uri = e.DownloadOperation.Uri;
        e.Cancel = true;
        OpenExternal(uri);
    }

    private void OnNavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (e.IsSuccess || e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled)
            return;
        ShowOfflinePage();
    }

    private void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.WebMessageAsJson.Trim('"') == "retry")
            _webView.CoreWebView2?.Navigate(HomeUrl);
    }

    private void ShowOfflinePage()
    {
        const string html = """
        <!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
        html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;background:#0b2545;color:#fff;font-family:Segoe UI,Arial,sans-serif;text-align:center;padding:24px}
        .card{max-width:420px}h1{font-size:28px;margin:0 0 10px}p{color:rgba(255,255,255,.72);line-height:1.6;margin:0 0 22px}
        button{background:#0e7c86;color:#fff;border:0;border-radius:10px;padding:12px 22px;font:inherit;font-weight:600;cursor:pointer}
        </style></head><body><main class="card"><h1>You're offline</h1><p>MedNexa needs an internet connection to load verified specialists and appointments.</p>
        <button onclick="window.chrome.webview.postMessage('retry')">Try again</button></main></body></html>
        """;
        _webView.NavigateToString(html);
    }

    private void ShowWebViewInstallPrompt()
    {
        var result = MessageBox.Show(
            this,
            "MedNexa uses Microsoft Edge WebView2, which is not installed on this PC.\n\nOpen the Microsoft download page to install it?",
            AppName,
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Information);
        if (result == DialogResult.Yes)
            OpenExternal(WebViewRuntimeUrl);
        Close();
    }

    private void OnKeyDown(object? sender, KeyEventArgs e)
    {
        if (e.Control && e.KeyCode == Keys.R)
        {
            _webView.CoreWebView2?.Reload();
            e.Handled = true;
            e.SuppressKeyPress = true;
        }
        else if (e.KeyCode == Keys.F5)
        {
            _webView.CoreWebView2?.Reload();
            e.Handled = true;
        }
        else if (e.Alt && e.KeyCode == Keys.Left && _webView.CoreWebView2?.CanGoBack == true)
        {
            _webView.CoreWebView2.GoBack();
            e.Handled = true;
        }
    }

    private static bool IsMedNexaHost(string host) =>
        host.Equals(HomeHost, StringComparison.OrdinalIgnoreCase);

    private static void OpenExternal(string url)
    {
        if (string.IsNullOrWhiteSpace(url))
            return;

        try
        {
            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }
        catch
        {
            // Ignore URLs that the shell cannot open.
        }
    }
}
