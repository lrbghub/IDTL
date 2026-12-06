// Care Companion desktop launcher.
// Serves the web app (embedded in this exe) on http://localhost:47821 and opens it
// in its own Microsoft Edge (or Chrome) app window. Data is kept in a private browser
// profile under %LOCALAPPDATA%\CareCompanion, so it survives restarts.
// Written for the C# 5 compiler that ships with Windows (.NET Framework 4.x).

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Management;
using System.Net;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Care Companion")]
[assembly: AssemblyProduct("Care Companion")]
[assembly: AssemblyDescription("Emergency SOS, medicine alarms, doctor appointments and family contacts")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class Program
{
    // Fixed port: the browser keeps saved data per address, so it must not change between runs.
    const int Port = 47821;
    static readonly string Url = "http://localhost:" + Port + "/";
    static readonly string DataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CareCompanion");
    static readonly string ProfileDir = Path.Combine(DataDir, "Profile");
    static readonly Dictionary<string, byte[]> Files = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);

    [STAThread]
    static int Main()
    {
        bool firstInstance;
        using (Mutex mutex = new Mutex(true, "CareCompanion-SingleInstance", out firstInstance))
        {
            if (!firstInstance)
            {
                // Already running: just bring up another window.
                OpenWindow();
                return 0;
            }

            LoadFiles();
            HttpListener listener = new HttpListener();
            listener.Prefixes.Add(Url);
            try
            {
                listener.Start();
            }
            catch (Exception ex)
            {
                MessageBox.Show("Care Companion could not start because port " + Port +
                    " is being used by another program.\n\n" + ex.Message,
                    "Care Companion", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Thread server = new Thread(delegate () { Serve(listener); });
            server.IsBackground = true;
            server.Start();

            bool appWindow = OpenWindow();
            if (appWindow)
            {
                WaitUntilWindowClosed();
            }
            else
            {
                MessageBox.Show("Care Companion is open in your web browser.\n\nKeep this message open while you use it. Click OK to quit.",
                    "Care Companion", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            listener.Stop();
        }
        return 0;
    }

    // ---------- web server ----------

    static void LoadFiles()
    {
        Assembly asm = Assembly.GetExecutingAssembly();
        foreach (string name in asm.GetManifestResourceNames())
        {
            if (!name.StartsWith("web/")) continue;
            using (Stream s = asm.GetManifestResourceStream(name))
            using (MemoryStream ms = new MemoryStream())
            {
                s.CopyTo(ms);
                Files[name.Substring(4)] = ms.ToArray();
            }
        }
    }

    static void Serve(HttpListener listener)
    {
        while (listener.IsListening)
        {
            HttpListenerContext ctx;
            try { ctx = listener.GetContext(); }
            catch { break; }
            ThreadPool.QueueUserWorkItem(delegate { Handle(ctx); });
        }
    }

    static void Handle(HttpListenerContext ctx)
    {
        try
        {
            string path = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath).TrimStart('/');
            if (path.Length == 0) path = "index.html";
            byte[] data;
            if (Files.TryGetValue(path, out data))
            {
                ctx.Response.ContentType = Mime(path);
                ctx.Response.AddHeader("Cache-Control", "no-cache");
                ctx.Response.ContentLength64 = data.Length;
                ctx.Response.OutputStream.Write(data, 0, data.Length);
            }
            else
            {
                ctx.Response.StatusCode = 404;
            }
        }
        catch
        {
            // client went away
        }
        finally
        {
            try { ctx.Response.Close(); } catch { }
        }
    }

    static string Mime(string path)
    {
        string ext = Path.GetExtension(path).ToLowerInvariant();
        switch (ext)
        {
            case ".html": return "text/html; charset=utf-8";
            case ".js": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".webmanifest": return "application/manifest+json";
            case ".json": return "application/json";
            case ".svg": return "image/svg+xml";
            case ".png": return "image/png";
            case ".ico": return "image/x-icon";
            default: return "application/octet-stream";
        }
    }

    // ---------- app window ----------

    static string FindBrowser()
    {
        string pf86 = Environment.GetEnvironmentVariable("ProgramFiles(x86)") ?? "";
        string pf = Environment.GetEnvironmentVariable("ProgramFiles") ?? "";
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] candidates =
        {
            Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(local, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(local, @"Google\Chrome\Application\chrome.exe"),
        };
        foreach (string c in candidates)
            if (File.Exists(c)) return c;
        return null;
    }

    /// Returns true if an app window was opened (Edge/Chrome), false if the default browser was used.
    static bool OpenWindow()
    {
        string browser = FindBrowser();
        if (browser == null)
        {
            Process.Start(Url);
            return false;
        }
        Directory.CreateDirectory(ProfileDir);
        string args = "--app=" + Url +
            " --user-data-dir=\"" + ProfileDir + "\"" +
            " --start-maximized --no-first-run --no-default-browser-check";
        Process.Start(new ProcessStartInfo(browser, args) { UseShellExecute = false });
        return true;
    }

    /// The browser may hand the window to a helper process, so watch for any process using our profile.
    static void WaitUntilWindowClosed()
    {
        Thread.Sleep(4000);
        int misses = 0;
        while (misses < 2)
        {
            Thread.Sleep(3000);
            if (ProfileInUse()) misses = 0; else misses++;
        }
    }

    static bool ProfileInUse()
    {
        try
        {
            using (ManagementObjectSearcher searcher = new ManagementObjectSearcher(
                "SELECT CommandLine FROM Win32_Process WHERE Name='msedge.exe' OR Name='chrome.exe'"))
            {
                foreach (ManagementObject o in searcher.Get())
                {
                    string cl = o["CommandLine"] as string;
                    if (cl != null && cl.IndexOf(ProfileDir, StringComparison.OrdinalIgnoreCase) >= 0) return true;
                }
            }
            return false;
        }
        catch
        {
            return true; // if we cannot check, keep the server running
        }
    }
}
