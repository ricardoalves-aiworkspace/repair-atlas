using System;
using System.Diagnostics;
using System.IO;
using System.Windows;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

class Atlas {
    [STAThread]
    public static void Main() {
        var view = new WebView2();
        var window = new Window { Title = "Repair Atlas", Content = view, Width = 1280, Height = 850 };
        window.Loaded += async (_, _) => {
            try {
                var folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "RepairAtlas");
                var env = await CoreWebView2Environment.CreateAsync(null, folder);
                await view.EnsureCoreWebView2Async(env);
                var core = view.CoreWebView2;
                core.SetVirtualHostNameToFolderMapping("atlas.local", Path.Combine(AppContext.BaseDirectory,"web"), CoreWebView2HostResourceAccessKind.DenyCors);
                core.NewWindowRequested += (_, e) => { e.Handled = true; External(e.Uri); };
                core.NavigationStarting += (_, e) => {
                    if (!e.Uri.StartsWith("https://atlas.local/")) { e.Cancel = true; External(e.Uri); }
                };
                core.Navigate("https://atlas.local/index.html");
            } catch (Exception e) { MessageBox.Show(e.Message, "Repair Atlas · WebView2"); }
        };
        window.Closed += (_, _) => view.Dispose();
        new Application().Run(window);
    }
    static void External(string url) {
        if (Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme == "https")
            Process.Start(new ProcessStartInfo(uri.AbsoluteUri){ UseShellExecute = true });
    }
}
