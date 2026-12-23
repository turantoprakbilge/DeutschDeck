using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace DeutschDeckDesktop
{
    internal enum LaunchMode
    {
        FullLocal,
        StaticLocal,
        HostedWeb
    }

    internal static class Program
    {
        private const string HostedUrl = "https://turantoprakbilge.github.io/DeutschDeck/";
        private const string MutexName = "Global\\DeutschDeck_SingleInstance";
        private static readonly int[] PreferredPorts = new int[] { 3847, 3857, 3867, 3877 };

        private static volatile bool _running = true;
        private static LaunchMode _mode = LaunchMode.FullLocal;
        private static int _port = 3847;
        private static string _appUrl = HostedUrl;
        private static string _repoDir = null;
        private static string _staticRoot = null;
        private static string _dataDir = null;
        private static string _logDir = null;
        private static string _appLogFile = null;
        private static string _serverLogFile = null;
        private static string _sessionFile = null;
        private static string _nodePath = null;
        private static bool _headless = false;

        private static NotifyIcon _trayIcon = null;
        private static ToolStripMenuItem _statusMenuItem = null;
        private static ToolStripMenuItem _restartMenuItem = null;
        private static ToolStripMenuItem _openDataMenuItem = null;
        private static ToolStripMenuItem _openServerLogMenuItem = null;
        private static Process _serverProcess = null;
        private static readonly object _serverLock = new object();
        private static readonly object _logLock = new object();
        private static readonly object _iconLock = new object();
        private static TcpListener _staticListener = null;
        private static Thread _staticServerThread = null;
        private static Thread _iconThread = null;

        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".htm", "text/html; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".mjs", "application/javascript; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".svg", "image/svg+xml" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".gif", "image/gif" },
            { ".webp", "image/webp" },
            { ".ico", "image/x-icon" },
            { ".mp3", "audio/mpeg" },
            { ".wav", "audio/wav" },
            { ".ogg", "audio/ogg" },
            { ".woff", "font/woff" },
            { ".woff2", "font/woff2" },
            { ".ttf", "font/ttf" },
            { ".txt", "text/plain; charset=utf-8" },
            { ".xml", "application/xml; charset=utf-8" },
            { ".wasm", "application/wasm" },
            { ".map", "application/json; charset=utf-8" }
        };

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
        private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr LoadImage(IntPtr hInst, string lpszName, uint uType, int cxDesired, int cyDesired, uint fuLoad);

        private const uint WM_SETICON = 0x0080;
        private const int ICON_SMALL = 0;
        private const int ICON_BIG = 1;
        private const uint IMAGE_ICON = 1;
        private const uint LR_LOADFROMFILE = 0x0010;

        [STAThread]
        static int Main(string[] args)
        {
            _logDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DeutschDeck");
            _appLogFile = Path.Combine(_logDir, "deutschdeck.log");
            _serverLogFile = Path.Combine(_logDir, "server.log");
            _sessionFile = Path.Combine(_logDir, "session.txt");

            try { Directory.CreateDirectory(_logDir); } catch { }

            AppDomain.CurrentDomain.UnhandledException += delegate(object s, UnhandledExceptionEventArgs e)
            {
                LogApp("FATAL: " + e.ExceptionObject);
            };
            Application.ThreadException += delegate(object s, ThreadExceptionEventArgs e)
            {
                LogApp("UI_ERR: " + e.Exception);
            };

            bool forceStatic = false;
            bool forceWeb = false;
            bool noWindow = false;
            int requestedPort = 0;

            if (args != null)
            {
                for (int i = 0; i < args.Length; i++)
                {
                    string arg = args[i];
                    if (string.Equals(arg, "--headless", StringComparison.OrdinalIgnoreCase))
                    {
                        _headless = true;
                    }
                    else if (string.Equals(arg, "--static", StringComparison.OrdinalIgnoreCase))
                    {
                        forceStatic = true;
                    }
                    else if (string.Equals(arg, "--web", StringComparison.OrdinalIgnoreCase))
                    {
                        forceWeb = true;
                    }
                    else if (string.Equals(arg, "--no-window", StringComparison.OrdinalIgnoreCase))
                    {
                        noWindow = true;
                    }
                    else if (string.Equals(arg, "--port", StringComparison.OrdinalIgnoreCase) && i + 1 < args.Length)
                    {
                        int p;
                        if (int.TryParse(args[i + 1], out p) && p > 0 && p < 65536)
                        {
                            requestedPort = p;
                        }
                        i++;
                    }
                }
            }

            if (!_headless)
            {
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
            }

            string exeDir = Path.GetDirectoryName(Application.ExecutablePath);
            _repoDir = FindRepoDir(exeDir);
            if (_repoDir != null)
            {
                _dataDir = Path.Combine(_repoDir, "data");
            }

            bool createdNew;
            Mutex mutex = null;
            try
            {
                mutex = new Mutex(true, MutexName, out createdNew);
            }
            catch
            {
                createdNew = true;
            }

            using (mutex)
            {
                if (!createdNew && !_headless)
                {
                    try
                    {
                        if (File.Exists(_sessionFile))
                        {
                            string[] lines = File.ReadAllLines(_sessionFile);
                            if (lines.Length >= 1 && lines[0].Trim().StartsWith("http", StringComparison.OrdinalIgnoreCase))
                            {
                                _appUrl = lines[0].Trim();
                                LaunchAppWindow(_appUrl);
                                return 0;
                            }
                        }
                    }
                    catch { }
                    MessageBox.Show("DeutschDeck is already running. Check your system tray.", "DeutschDeck", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return 0;
                }

                // Determine launch mode
                if (forceWeb)
                {
                    _mode = LaunchMode.HostedWeb;
                    _appUrl = HostedUrl;
                }
                else if (forceStatic)
                {
                    _staticRoot = FindStaticRoot(exeDir, _repoDir);
                    if (_staticRoot == null)
                    {
                        ReportError("Static web bundle not found (expected web\\index.html or dist\\index.html).");
                        return 1;
                    }
                    _mode = LaunchMode.StaticLocal;
                }
                else if (_repoDir != null)
                {
                    _nodePath = FindNodeExe();
                    bool nodeOk = _nodePath != null && GetNodeMajorVersion(_nodePath) >= 22;
                    bool hasTsx = File.Exists(Path.Combine(_repoDir, "node_modules", "tsx", "dist", "cli.mjs"));
                    bool hasDist = File.Exists(Path.Combine(_repoDir, "dist", "index.html"));

                    if (!nodeOk)
                    {
                        if (_headless)
                        {
                            ReportError("Node.js 22.5+ is required for Full Local mode.");
                            return 1;
                        }
                        string msg = _nodePath == null
                            ? "Node.js 22.5 or newer was not found on this PC.\n\nYou can still open the full DeutschDeck web app in a dedicated desktop window, or install Node.js for the local Express/SQLite/agy backend."
                            : "Your installed Node.js version is older than 22.5 (required for built-in node:sqlite).\n\nYou can open the hosted DeutschDeck desktop window instead, or update Node.js.";
                        DialogResult dr = ShowChoiceDialog(
                            "DeutschDeck — Node.js Runtime",
                            msg,
                            "Open Live Web App Window",
                            "Download Node.js",
                            "Cancel"
                        );
                        if (dr == DialogResult.Yes)
                        {
                            _mode = LaunchMode.HostedWeb;
                            _appUrl = HostedUrl;
                        }
                        else if (dr == DialogResult.No)
                        {
                            OpenExternal("https://nodejs.org/");
                            return 0;
                        }
                        else
                        {
                            return 0;
                        }
                    }
                    else if (!hasTsx || !hasDist)
                    {
                        if (_headless)
                        {
                            ReportError("Missing dependencies or build output. Run 'npm ci && npm run build' first.");
                            return 1;
                        }

                        if (!hasTsx)
                        {
                            DialogResult dr = ShowChoiceDialog(
                                "DeutschDeck — First-Time Setup",
                                "This DeutschDeck folder has not been initialized yet (missing node_modules).\n\nInstall dependencies and build the local studio now, or open the live web app in a dedicated desktop window?",
                                "Install & Build Local Studio",
                                "Open Live Web App Window",
                                "Cancel"
                            );
                            if (dr == DialogResult.Yes)
                            {
                                bool ok = RunSetupDialog(_repoDir, true, true);
                                if (!ok) return 1;
                            }
                            else if (dr == DialogResult.No)
                            {
                                _mode = LaunchMode.HostedWeb;
                                _appUrl = HostedUrl;
                            }
                            else
                            {
                                return 0;
                            }
                        }
                        else if (!hasDist)
                        {
                            bool ok = RunSetupDialog(_repoDir, false, true);
                            if (!ok) return 1;
                        }

                        if (_mode != LaunchMode.HostedWeb)
                        {
                            _mode = LaunchMode.FullLocal;
                        }
                    }
                    else
                    {
                        _mode = LaunchMode.FullLocal;
                    }
                }
                else
                {
                    _staticRoot = FindStaticRoot(exeDir, null);
                    if (_staticRoot != null)
                    {
                        _mode = LaunchMode.StaticLocal;
                    }
                    else
                    {
                        _mode = LaunchMode.HostedWeb;
                        _appUrl = HostedUrl;
                    }
                }

                // Start chosen backend
                if (_mode == LaunchMode.FullLocal)
                {
                    _port = SelectFreePort(requestedPort);
                    _appUrl = "http://127.0.0.1:" + _port;
                    if (!StartNodeServer(_repoDir, _nodePath, _port))
                    {
                        return 1;
                    }
                }
                else if (_mode == LaunchMode.StaticLocal)
                {
                    _port = SelectFreePort(requestedPort);
                    _appUrl = "http://127.0.0.1:" + _port;
                    if (!StartStaticServer(_staticRoot, _port))
                    {
                        return 1;
                    }
                }

                if (!_headless)
                {
                    WriteSessionFile();
                }

                LogApp("STARTED mode=" + _mode + " url=" + _appUrl);

                if (_headless)
                {
                    Console.WriteLine("MODE=" + _mode);
                    Console.WriteLine("PORT=" + _port);
                    Console.WriteLine("URL=" + _appUrl);
                    Console.Out.Flush();

                    Console.CancelKeyPress += delegate(object s, ConsoleCancelEventArgs e)
                    {
                        e.Cancel = true;
                        StopBackends();
                        _running = false;
                    };

                    AppDomain.CurrentDomain.ProcessExit += delegate(object s, EventArgs e)
                    {
                        StopBackends();
                    };

                    while (_running)
                    {
                        if (_mode == LaunchMode.FullLocal)
                        {
                            lock (_serverLock)
                            {
                                if (_serverProcess == null || _serverProcess.HasExited)
                                {
                                    LogApp("Headless: node server exited unexpectedly.");
                                    return 1;
                                }
                            }
                        }
                        Thread.Sleep(250);
                    }
                    return 0;
                }

                AppDomain.CurrentDomain.ProcessExit += delegate(object s, EventArgs e)
                {
                    StopBackends();
                };

                SetupTrayIcon();
                StartTaskbarIconWatcher();

                if (!noWindow)
                {
                    LaunchAppWindow(_appUrl);
                }

                ShowTrayBalloon("DeutschDeck is running in the system tray. Right-click the icon for options or to quit.");

                Application.Run();
                StopBackends();
                return 0;
            }
        }

        private static string FindRepoDir(string exeDir)
        {
            if (string.IsNullOrEmpty(exeDir)) return null;
            if (File.Exists(Path.Combine(exeDir, "server", "index.ts")) &&
                File.Exists(Path.Combine(exeDir, "package.json")))
            {
                return exeDir;
            }
            DirectoryInfo parent = Directory.GetParent(exeDir);
            if (parent != null &&
                File.Exists(Path.Combine(parent.FullName, "server", "index.ts")) &&
                File.Exists(Path.Combine(parent.FullName, "package.json")))
            {
                return parent.FullName;
            }
            return null;
        }

        private static string FindStaticRoot(string exeDir, string repoDir)
        {
            List<string> candidates = new List<string>();
            if (!string.IsNullOrEmpty(exeDir))
            {
                candidates.Add(Path.Combine(exeDir, "web"));
                candidates.Add(Path.Combine(exeDir, "dist"));
            }
            if (!string.IsNullOrEmpty(repoDir))
            {
                candidates.Add(Path.Combine(repoDir, "dist"));
            }
            foreach (string c in candidates)
            {
                if (File.Exists(Path.Combine(c, "index.html")))
                {
                    return Path.GetFullPath(c);
                }
            }
            return null;
        }

        private static string FindNodeExe()
        {
            string fromPath = FindExecutableOnPath("node.exe");
            if (fromPath != null) return fromPath;

            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"nodejs\node.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"nodejs\node.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\nodejs\node.exe")
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        private static string FindNpmCmd()
        {
            string fromPath = FindExecutableOnPath("npm.cmd");
            if (fromPath != null) return fromPath;

            string node = FindNodeExe();
            if (node != null)
            {
                string beside = Path.Combine(Path.GetDirectoryName(node), "npm.cmd");
                if (File.Exists(beside)) return beside;
            }
            return "npm.cmd";
        }

        private static string FindExecutableOnPath(string fileName)
        {
            string pathEnv = Environment.GetEnvironmentVariable("PATH");
            if (string.IsNullOrEmpty(pathEnv)) return null;
            string[] dirs = pathEnv.Split(new char[] { ';' }, StringSplitOptions.RemoveEmptyEntries);
            foreach (string d in dirs)
            {
                try
                {
                    string candidate = Path.Combine(d.Trim().Trim('"'), fileName);
                    if (File.Exists(candidate)) return candidate;
                }
                catch { }
            }
            return null;
        }

        private static int GetNodeMajorVersion(string nodePath)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo(nodePath, "-v");
                psi.UseShellExecute = false;
                psi.RedirectStandardOutput = true;
                psi.CreateNoWindow = true;
                using (Process p = Process.Start(psi))
                {
                    string output = p.StandardOutput.ReadToEnd().Trim();
                    p.WaitForExit(4000);
                    if (output.StartsWith("v", StringComparison.OrdinalIgnoreCase))
                    {
                        output = output.Substring(1);
                    }
                    int dot = output.IndexOf('.');
                    string majorStr = dot > 0 ? output.Substring(0, dot) : output;
                    int major;
                    if (int.TryParse(majorStr, out major)) return major;
                }
            }
            catch { }
            return 0;
        }

        private static int SelectFreePort(int requestedPort)
        {
            if (requestedPort > 0 && IsPortFree(requestedPort))
            {
                return requestedPort;
            }
            foreach (int p in PreferredPorts)
            {
                if (IsPortFree(p)) return p;
            }
            TcpListener listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start();
            int freePort = ((IPEndPoint)listener.LocalEndpoint).Port;
            listener.Stop();
            return freePort;
        }

        private static bool IsPortFree(int port)
        {
            TcpListener listener = null;
            try
            {
                listener = new TcpListener(IPAddress.Loopback, port);
                listener.Start();
                return true;
            }
            catch
            {
                return false;
            }
            finally
            {
                if (listener != null)
                {
                    try { listener.Stop(); } catch { }
                }
            }
        }

        private static void RotateLogIfLarge(string path)
        {
            try
            {
                FileInfo fi = new FileInfo(path);
                if (fi.Exists && fi.Length > 2 * 1024 * 1024)
                {
                    string backup = path + ".old";
                    if (File.Exists(backup)) File.Delete(backup);
                    File.Move(path, backup);
                }
            }
            catch { }
        }

        private static string EnhancePathWithAgy(string existingPath)
        {
            try
            {
                string current = existingPath ?? string.Empty;
                if (FindExecutableOnPath("agy.exe") != null) return current;

                string wingetPkgs = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\WinGet\Packages");
                if (Directory.Exists(wingetPkgs))
                {
                    string[] matches = Directory.GetDirectories(wingetPkgs, "Google.AntigravityCLI*");
                    foreach (string dir in matches)
                    {
                        if (File.Exists(Path.Combine(dir, "agy.exe")) &&
                            current.IndexOf(dir, StringComparison.OrdinalIgnoreCase) < 0)
                        {
                            return dir + ";" + current;
                        }
                    }
                }
                return current;
            }
            catch
            {
                return existingPath ?? string.Empty;
            }
        }

        private static bool StartNodeServer(string repoDir, string nodePath, int port)
        {
            string tsxCli = Path.Combine(repoDir, "node_modules", "tsx", "dist", "cli.mjs");
            if (!File.Exists(tsxCli))
            {
                ReportError("Could not find tsx CLI at:\n" + tsxCli + "\n\nPlease run 'npm ci' inside the DeutschDeck folder.");
                return false;
            }

            RotateLogIfLarge(_serverLogFile);
            AppendServerLog("=== Starting DeutschDeck local server on http://127.0.0.1:" + port + " (" + DateTime.Now.ToString("s") + ") ===");

            ProcessStartInfo psi = new ProcessStartInfo(nodePath, "\"" + tsxCli + "\" server/index.ts");
            psi.WorkingDirectory = repoDir;
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            psi.RedirectStandardOutput = true;
            psi.RedirectStandardError = true;
            psi.EnvironmentVariables["HOST"] = "127.0.0.1";
            psi.EnvironmentVariables["PORT"] = port.ToString();
            psi.EnvironmentVariables["PATH"] = EnhancePathWithAgy(psi.EnvironmentVariables["PATH"]);

            Process proc = new Process();
            proc.StartInfo = psi;
            proc.EnableRaisingEvents = true;
            proc.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
            {
                if (!string.IsNullOrEmpty(e.Data)) AppendServerLog("[OUT] " + e.Data);
            };
            proc.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
            {
                if (!string.IsNullOrEmpty(e.Data)) AppendServerLog("[ERR] " + e.Data);
            };

            try
            {
                proc.Start();
                proc.BeginOutputReadLine();
                proc.BeginErrorReadLine();
            }
            catch (Exception ex)
            {
                ReportError("Failed to start DeutschDeck server:\n" + ex.Message);
                return false;
            }

            lock (_serverLock)
            {
                _serverProcess = proc;
            }

            string healthUrl = "http://127.0.0.1:" + port + "/api/health";
            DateTime deadline = DateTime.UtcNow.AddSeconds(25);
            while (DateTime.UtcNow < deadline)
            {
                if (proc.HasExited)
                {
                    ReportError("DeutschDeck server exited early (code " + proc.ExitCode + ").\n\nRecent log:\n" + ReadTail(_serverLogFile, 12));
                    return false;
                }
                if (CheckHealth(healthUrl))
                {
                    return true;
                }
                Thread.Sleep(250);
            }

            StopNodeServer();
            ReportError("Timed out waiting for DeutschDeck server at " + healthUrl + ".\n\nRecent log:\n" + ReadTail(_serverLogFile, 12));
            return false;
        }

        private static bool CheckHealth(string url)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Proxy = null;
                req.Timeout = 1500;
                req.ReadWriteTimeout = 1500;
                req.Method = "GET";
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    if (resp.StatusCode != HttpStatusCode.OK) return false;
                    using (StreamReader sr = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                    {
                        string body = sr.ReadToEnd();
                        return body.IndexOf("\"ok\":true", StringComparison.OrdinalIgnoreCase) >= 0 ||
                               body.IndexOf("\"ok\": true", StringComparison.OrdinalIgnoreCase) >= 0;
                    }
                }
            }
            catch
            {
                return false;
            }
        }

        private static bool StartStaticServer(string rootDir, int port)
        {
            try
            {
                _staticRoot = Path.GetFullPath(rootDir);
                _staticListener = new TcpListener(IPAddress.Loopback, port);
                _staticListener.Start();
            }
            catch (Exception ex)
            {
                ReportError("Could not start built-in static server on port " + port + ":\n" + ex.Message);
                return false;
            }

            _staticServerThread = new Thread(RunStaticServerLoop);
            _staticServerThread.IsBackground = true;
            _staticServerThread.Start();
            return true;
        }

        private static void RunStaticServerLoop()
        {
            while (_running && _staticListener != null)
            {
                try
                {
                    TcpClient client = _staticListener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(delegate(object state)
                    {
                        HandleStaticClient((TcpClient)state);
                    }, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void WriteHttpHeader(Stream stream, int statusCode, string reason, string contentType, long contentLength, string extraHeaders)
        {
            StringBuilder sb = new StringBuilder();
            sb.Append("HTTP/1.1 ").Append(statusCode).Append(' ').Append(reason).Append("\r\n");
            if (!string.IsNullOrEmpty(contentType))
            {
                sb.Append("Content-Type: ").Append(contentType).Append("\r\n");
            }
            sb.Append("Content-Length: ").Append(contentLength).Append("\r\n");
            sb.Append("Connection: close\r\n");
            sb.Append("X-Content-Type-Options: nosniff\r\n");
            sb.Append("Accept-Ranges: bytes\r\n");
            if (!string.IsNullOrEmpty(extraHeaders))
            {
                sb.Append(extraHeaders);
            }
            sb.Append("\r\n");
            byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
            stream.Write(headerBytes, 0, headerBytes.Length);
        }

        private static string ReadHttpRequestHeaders(NetworkStream stream)
        {
            byte[] buf = new byte[16384];
            int total = 0;
            while (total < buf.Length)
            {
                int read = stream.Read(buf, total, buf.Length - total);
                if (read <= 0) break;
                total += read;
                string soFar = Encoding.ASCII.GetString(buf, 0, total);
                if (soFar.IndexOf("\r\n\r\n", StringComparison.Ordinal) >= 0)
                {
                    return soFar;
                }
            }
            return Encoding.ASCII.GetString(buf, 0, total);
        }

        private static void HandleStaticClient(TcpClient client)
        {
            using (client)
            {
                client.ReceiveTimeout = 5000;
                client.SendTimeout = 15000;
                NetworkStream stream = null;
                try
                {
                    stream = client.GetStream();
                    string rawReq = ReadHttpRequestHeaders(stream);
                    if (string.IsNullOrEmpty(rawReq)) return;

                    int headerEnd = rawReq.IndexOf("\r\n\r\n", StringComparison.Ordinal);
                    string headerBlock = headerEnd >= 0 ? rawReq.Substring(0, headerEnd) : rawReq;
                    string[] lines = headerBlock.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
                    if (lines.Length == 0) return;

                    string[] reqParts = lines[0].Split(' ');
                    if (reqParts.Length < 2)
                    {
                        WriteHttpHeader(stream, 400, "Bad Request", "text/plain; charset=utf-8", 0, null);
                        return;
                    }

                    string method = reqParts[0].Trim();
                    string rawTarget = reqParts[1].Trim();
                    if (!string.Equals(method, "GET", StringComparison.OrdinalIgnoreCase) &&
                        !string.Equals(method, "HEAD", StringComparison.OrdinalIgnoreCase))
                    {
                        WriteHttpHeader(stream, 405, "Method Not Allowed", "text/plain; charset=utf-8", 0, null);
                        return;
                    }

                    string rangeHeader = null;
                    for (int i = 1; i < lines.Length; i++)
                    {
                        if (lines[i].StartsWith("Range:", StringComparison.OrdinalIgnoreCase))
                        {
                            rangeHeader = lines[i].Substring(6).Trim();
                            break;
                        }
                    }

                    int qIdx = rawTarget.IndexOf('?');
                    string rawPath = qIdx >= 0 ? rawTarget.Substring(0, qIdx) : rawTarget;
                    int hIdx = rawPath.IndexOf('#');
                    if (hIdx >= 0) rawPath = rawPath.Substring(0, hIdx);
                    rawPath = Uri.UnescapeDataString(rawPath);

                    if (rawPath == "/api/health")
                    {
                        byte[] health = Encoding.UTF8.GetBytes("{\"ok\":true,\"mode\":\"static\"}");
                        WriteHttpHeader(stream, 200, "OK", "application/json; charset=utf-8", health.Length, "Cache-Control: no-store\r\n");
                        if (string.Equals(method, "GET", StringComparison.OrdinalIgnoreCase))
                        {
                            stream.Write(health, 0, health.Length);
                        }
                        return;
                    }

                    string rel = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                    if (string.IsNullOrEmpty(rel))
                    {
                        rel = "index.html";
                    }

                    string rootWithSep = _staticRoot.EndsWith(Path.DirectorySeparatorChar.ToString())
                        ? _staticRoot
                        : _staticRoot + Path.DirectorySeparatorChar;

                    string target = Path.GetFullPath(Path.Combine(_staticRoot, rel));
                    if (!target.StartsWith(rootWithSep, StringComparison.OrdinalIgnoreCase) &&
                        !string.Equals(target, _staticRoot, StringComparison.OrdinalIgnoreCase))
                    {
                        WriteHttpHeader(stream, 403, "Forbidden", "text/plain; charset=utf-8", 0, null);
                        return;
                    }

                    if (!File.Exists(target))
                    {
                        if (string.IsNullOrEmpty(Path.GetExtension(rawPath)))
                        {
                            target = Path.Combine(_staticRoot, "index.html");
                        }
                    }

                    if (!File.Exists(target))
                    {
                        WriteHttpHeader(stream, 404, "Not Found", "text/plain; charset=utf-8", 0, null);
                        return;
                    }

                    string ext = Path.GetExtension(target);
                    string mime;
                    if (!MimeTypes.TryGetValue(ext, out mime))
                    {
                        mime = "application/octet-stream";
                    }

                    FileInfo fi = new FileInfo(target);
                    long fileLength = fi.Length;
                    string cacheHeader;
                    if (rel.StartsWith("assets" + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                    {
                        cacheHeader = "Cache-Control: public, max-age=31536000, immutable\r\n";
                    }
                    else if (rel.StartsWith("art" + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) ||
                             rel.StartsWith("audio" + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                    {
                        cacheHeader = "Cache-Control: public, max-age=604800\r\n";
                    }
                    else
                    {
                        cacheHeader = "Cache-Control: no-cache\r\n";
                    }

                    long start = 0;
                    long end = fileLength - 1;
                    bool isRange = false;

                    if (!string.IsNullOrEmpty(rangeHeader) &&
                        rangeHeader.StartsWith("bytes=", StringComparison.OrdinalIgnoreCase) &&
                        fileLength > 0)
                    {
                        string spec = rangeHeader.Substring(6).Trim();
                        int comma = spec.IndexOf(',');
                        if (comma >= 0) spec = spec.Substring(0, comma).Trim();
                        string[] parts = spec.Split('-');
                        if (parts.Length == 2)
                        {
                            long parsedStart;
                            long parsedEnd;
                            if (string.IsNullOrEmpty(parts[0]) && long.TryParse(parts[1], out parsedEnd))
                            {
                                start = Math.Max(0, fileLength - parsedEnd);
                                end = fileLength - 1;
                                isRange = true;
                            }
                            else if (long.TryParse(parts[0], out parsedStart))
                            {
                                start = parsedStart;
                                if (string.IsNullOrEmpty(parts[1]))
                                {
                                    end = fileLength - 1;
                                    isRange = true;
                                }
                                else if (long.TryParse(parts[1], out parsedEnd))
                                {
                                    end = Math.Min(parsedEnd, fileLength - 1);
                                    isRange = true;
                                }
                            }
                        }

                        if (isRange && (start < 0 || start >= fileLength || end < start))
                        {
                            WriteHttpHeader(stream, 416, "Range Not Satisfiable", "text/plain; charset=utf-8", 0, "Content-Range: bytes */" + fileLength + "\r\n");
                            return;
                        }
                    }

                    long lengthToSend = (fileLength == 0) ? 0 : (end - start + 1);
                    if (isRange)
                    {
                        WriteHttpHeader(stream, 206, "Partial Content", mime, lengthToSend, cacheHeader + "Content-Range: bytes " + start + "-" + end + "/" + fileLength + "\r\n");
                    }
                    else
                    {
                        WriteHttpHeader(stream, 200, "OK", mime, lengthToSend, cacheHeader);
                    }

                    if (string.Equals(method, "GET", StringComparison.OrdinalIgnoreCase) && lengthToSend > 0)
                    {
                        using (FileStream fs = new FileStream(target, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                        {
                            if (start > 0) fs.Seek(start, SeekOrigin.Begin);
                            byte[] buf = new byte[65536];
                            long remaining = lengthToSend;
                            while (remaining > 0)
                            {
                                int toRead = (int)Math.Min(buf.Length, remaining);
                                int read = fs.Read(buf, 0, toRead);
                                if (read <= 0) break;
                                stream.Write(buf, 0, read);
                                remaining -= read;
                            }
                        }
                    }
                    stream.Flush();
                }
                catch { }
            }
        }

        private static void StopBackends()
        {
            StopStaticServer();
            StopNodeServer();
            try
            {
                if (File.Exists(_sessionFile)) File.Delete(_sessionFile);
            }
            catch { }
        }

        private static void StopStaticServer()
        {
            try
            {
                if (_staticListener != null)
                {
                    _staticListener.Stop();
                    _staticListener = null;
                }
            }
            catch { }
        }

        private static void StopNodeServer()
        {
            Process proc = null;
            lock (_serverLock)
            {
                proc = _serverProcess;
                _serverProcess = null;
            }
            if (proc == null) return;

            try
            {
                if (!proc.HasExited)
                {
                    int pid = proc.Id;
                    try
                    {
                        ProcessStartInfo tk = new ProcessStartInfo("taskkill.exe", "/T /F /PID " + pid);
                        tk.UseShellExecute = false;
                        tk.CreateNoWindow = true;
                        using (Process killer = Process.Start(tk))
                        {
                            killer.WaitForExit(3500);
                        }
                    }
                    catch
                    {
                        try { proc.Kill(); } catch { }
                    }
                }
            }
            catch { }
            finally
            {
                try { proc.Dispose(); } catch { }
            }
        }

        private static void SetupTrayIcon()
        {
            ContextMenuStrip menu = new ContextMenuStrip();

            ToolStripMenuItem openItem = new ToolStripMenuItem("Open DeutschDeck");
            openItem.Font = new Font(openItem.Font, FontStyle.Bold);
            openItem.Click += delegate { LaunchAppWindow(_appUrl); };

            ToolStripMenuItem ambientItem = new ToolStripMenuItem("B1 Ambient / Ekran Koruyucu Modu");
            ambientItem.Click += delegate { LaunchAppWindow(_appUrl + "/#ambient"); };

            ToolStripMenuItem browserItem = new ToolStripMenuItem("Open in Default Browser");
            browserItem.Click += delegate { OpenExternal(_appUrl); };

            _statusMenuItem = new ToolStripMenuItem(GetModeStatusLabel());
            _statusMenuItem.Enabled = false;

            ToolStripMenuItem liveSiteItem = new ToolStripMenuItem("Open Hosted Live Site");
            liveSiteItem.Click += delegate { OpenExternal(HostedUrl); };

            ToolStripMenuItem copyUrlItem = new ToolStripMenuItem("Copy App URL");
            copyUrlItem.Click += delegate
            {
                try
                {
                    Clipboard.SetText(_appUrl);
                    ShowTrayBalloon("Copied " + _appUrl + " to clipboard.");
                }
                catch { }
            };

            _openDataMenuItem = new ToolStripMenuItem("Open Data Folder");
            _openDataMenuItem.Enabled = !string.IsNullOrEmpty(_dataDir) && Directory.Exists(_dataDir);
            _openDataMenuItem.Click += delegate
            {
                if (!string.IsNullOrEmpty(_dataDir))
                {
                    try { Directory.CreateDirectory(_dataDir); } catch { }
                    OpenExternal(_dataDir);
                }
            };

            _openServerLogMenuItem = new ToolStripMenuItem("Open Server Log");
            _openServerLogMenuItem.Enabled = _mode == LaunchMode.FullLocal;
            _openServerLogMenuItem.Click += delegate
            {
                if (File.Exists(_serverLogFile))
                {
                    OpenExternal(_serverLogFile);
                }
                else
                {
                    OpenExternal(_logDir);
                }
            };

            _restartMenuItem = new ToolStripMenuItem("Restart Local Server");
            _restartMenuItem.Enabled = _mode == LaunchMode.FullLocal;
            _restartMenuItem.Click += delegate
            {
                if (_mode != LaunchMode.FullLocal) return;
                _restartMenuItem.Enabled = false;
                ThreadPool.QueueUserWorkItem(delegate
                {
                    StopNodeServer();
                    Thread.Sleep(300);
                    _port = SelectFreePort(_port);
                    _appUrl = "http://127.0.0.1:" + _port;
                    bool ok = StartNodeServer(_repoDir, _nodePath, _port);
                    if (ok)
                    {
                        WriteSessionFile();
                        ShowTrayBalloon("DeutschDeck local server restarted on port " + _port + ".");
                    }
                    if (_trayIcon != null && _trayIcon.ContextMenuStrip != null)
                    {
                        try
                        {
                            _trayIcon.ContextMenuStrip.BeginInvoke(new MethodInvoker(delegate
                            {
                                _statusMenuItem.Text = GetModeStatusLabel();
                                _restartMenuItem.Enabled = _mode == LaunchMode.FullLocal;
                            }));
                        }
                        catch { }
                    }
                });
            };

            ToolStripMenuItem quitItem = new ToolStripMenuItem("Quit DeutschDeck");
            quitItem.Click += delegate { Shutdown(); };

            menu.Items.Add(openItem);
            menu.Items.Add(ambientItem);
            menu.Items.Add(browserItem);
            menu.Items.Add(_statusMenuItem);
            if (_mode != LaunchMode.HostedWeb)
            {
                menu.Items.Add(liveSiteItem);
            }
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(copyUrlItem);
            menu.Items.Add(_openDataMenuItem);
            menu.Items.Add(_openServerLogMenuItem);
            menu.Items.Add(_restartMenuItem);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(quitItem);

            _trayIcon = new NotifyIcon();
            _trayIcon.Icon = BuildTrayIcon();
            _trayIcon.Text = "DeutschDeck — telc Deutsch B1 Studio";
            _trayIcon.ContextMenuStrip = menu;
            _trayIcon.Visible = true;
            _trayIcon.DoubleClick += delegate { LaunchAppWindow(_appUrl); };
        }

        private static string GetModeStatusLabel()
        {
            if (_mode == LaunchMode.FullLocal)
            {
                return "Mode: Full Local (127.0.0.1:" + _port + ")";
            }
            if (_mode == LaunchMode.StaticLocal)
            {
                return "Mode: Local Static (127.0.0.1:" + _port + ")";
            }
            return "Mode: Hosted Web App";
        }

        private static void ShowTrayBalloon(string message)
        {
            try
            {
                if (_trayIcon != null && _trayIcon.Visible)
                {
                    _trayIcon.ShowBalloonTip(2500, "DeutschDeck", message, ToolTipIcon.Info);
                }
            }
            catch { }
        }

        private static void Shutdown()
        {
            _running = false;
            StopBackends();
            try
            {
                if (_trayIcon != null)
                {
                    _trayIcon.Visible = false;
                    _trayIcon.Dispose();
                    _trayIcon = null;
                }
            }
            catch { }
            Application.Exit();
        }

        private static void WriteSessionFile()
        {
            try
            {
                File.WriteAllLines(_sessionFile, new string[] { _appUrl, _mode.ToString(), _port.ToString() });
            }
            catch { }
        }

        private static Icon BuildTrayIcon()
        {
            try
            {
                byte[] bytes = GetEmbeddedIcoBytes();
                if (bytes != null)
                {
                    using (MemoryStream ms = new MemoryStream(bytes))
                    {
                        return new Icon(ms, 32, 32);
                    }
                }
                Icon assoc = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                if (assoc != null) return assoc;
            }
            catch { }
            return SystemIcons.Application;
        }

        private static byte[] GetEmbeddedIcoBytes()
        {
            try
            {
                string exeDir = Path.GetDirectoryName(Application.ExecutablePath);
                string diskIco = Path.Combine(exeDir, "desktop", "deutschdeck.ico");
                if (File.Exists(diskIco)) return File.ReadAllBytes(diskIco);
                using (Stream rs = Assembly.GetExecutingAssembly().GetManifestResourceStream("DeutschDeck.deutschdeck.ico"))
                {
                    if (rs != null)
                    {
                        using (MemoryStream ms = new MemoryStream())
                        {
                            rs.CopyTo(ms);
                            return ms.ToArray();
                        }
                    }
                }
            }
            catch { }
            return null;
        }

        private static void StartTaskbarIconWatcher()
        {
            lock (_iconLock)
            {
                if (_iconThread != null && _iconThread.IsAlive) return;
                _iconThread = new Thread((ThreadStart)delegate
                {
                    try
                    {
                        string icoFile = Path.Combine(_logDir, "deutschdeck.ico");
                        byte[] icoBytes = GetEmbeddedIcoBytes();
                        if (icoBytes != null)
                        {
                            bool needWrite = !File.Exists(icoFile);
                            if (!needWrite)
                            {
                                try { needWrite = new FileInfo(icoFile).Length != icoBytes.Length; } catch { needWrite = true; }
                            }
                            if (needWrite) File.WriteAllBytes(icoFile, icoBytes);
                        }
                        if (!File.Exists(icoFile)) return;

                        IntPtr hBig = LoadImage(IntPtr.Zero, icoFile, IMAGE_ICON, 256, 256, LR_LOADFROMFILE);
                        IntPtr hSmall = LoadImage(IntPtr.Zero, icoFile, IMAGE_ICON, 48, 48, LR_LOADFROMFILE);
                        if (hBig == IntPtr.Zero && hSmall == IntPtr.Zero) return;

                        int ticks = 0;
                        bool applied = false;
                        while (_running && !applied && ticks < 40)
                        {
                            EnumWindows(delegate(IntPtr hWnd, IntPtr lParam)
                            {
                                StringBuilder sb = new StringBuilder(128);
                                GetWindowText(hWnd, sb, sb.Capacity);
                                string title = sb.ToString();
                                if (title.StartsWith("DeutschDeck", StringComparison.OrdinalIgnoreCase))
                                {
                                    if (hBig != IntPtr.Zero) SendMessage(hWnd, WM_SETICON, new IntPtr(ICON_BIG), hBig);
                                    if (hSmall != IntPtr.Zero) SendMessage(hWnd, WM_SETICON, new IntPtr(ICON_SMALL), hSmall);
                                    applied = true;
                                }
                                return true;
                            }, IntPtr.Zero);
                            if (applied) break;
                            ticks++;
                            Thread.Sleep(ticks < 10 ? 750 : 1500);
                        }
                    }
                    catch { }
                    finally
                    {
                        lock (_iconLock) { _iconThread = null; }
                    }
                });
                _iconThread.IsBackground = true;
                _iconThread.Start();
            }
        }

        private static void LaunchAppWindow(string url)
        {
            StartTaskbarIconWatcher();
            string edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe");
            if (!File.Exists(edgePath))
            {
                edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe");
            }
            string chromePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe");
            if (!File.Exists(chromePath))
            {
                chromePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe");
            }
            string bravePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"BraveSoftware\Brave-Browser\Application\brave.exe");
            if (!File.Exists(bravePath))
            {
                bravePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"BraveSoftware\Brave-Browser\Application\brave.exe");
            }

            string profileDir = Path.Combine(_logDir, "WindowProfile");
            try { Directory.CreateDirectory(profileDir); } catch { }

            string browserArgs = "--app=\"" + url + "\" --user-data-dir=\"" + profileDir + "\" --window-size=1360,860 --disable-extensions --no-first-run";

            try
            {
                if (File.Exists(edgePath))
                {
                    ProcessStartInfo psi = new ProcessStartInfo(edgePath, browserArgs);
                    psi.UseShellExecute = false;
                    Process.Start(psi);
                    return;
                }
                if (File.Exists(chromePath))
                {
                    ProcessStartInfo psi = new ProcessStartInfo(chromePath, browserArgs);
                    psi.UseShellExecute = false;
                    Process.Start(psi);
                    return;
                }
                if (File.Exists(bravePath))
                {
                    ProcessStartInfo psi = new ProcessStartInfo(bravePath, browserArgs);
                    psi.UseShellExecute = false;
                    Process.Start(psi);
                    return;
                }
                OpenExternal(url);
            }
            catch (Exception ex)
            {
                ReportError("Could not launch DeutschDeck window:\n" + ex.Message);
            }
        }

        private static void OpenExternal(string target)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo(target);
                psi.UseShellExecute = true;
                Process.Start(psi);
            }
            catch { }
        }

        private static DialogResult ShowChoiceDialog(string title, string message, string primaryText, string secondaryText, string cancelText)
        {
            Form form = new Form();
            form.Text = title;
            form.Size = new Size(490, 240);
            form.FormBorderStyle = FormBorderStyle.FixedDialog;
            form.MaximizeBox = false;
            form.MinimizeBox = false;
            form.StartPosition = FormStartPosition.CenterScreen;
            form.BackColor = Color.FromArgb(246, 241, 229);
            form.Font = new Font("Segoe UI", 9.5f);
            form.Icon = BuildTrayIcon();

            Label body = new Label();
            body.Text = message;
            body.Location = new Point(22, 22);
            body.Size = new Size(432, 118);
            body.ForeColor = Color.FromArgb(31, 41, 36);

            Button btnPrimary = new Button();
            btnPrimary.Text = primaryText;
            btnPrimary.DialogResult = DialogResult.Yes;
            btnPrimary.Location = new Point(22, 152);
            btnPrimary.Size = new Size(190, 34);
            btnPrimary.BackColor = Color.FromArgb(27, 115, 81);
            btnPrimary.ForeColor = Color.White;
            btnPrimary.FlatStyle = FlatStyle.Flat;
            btnPrimary.FlatAppearance.BorderSize = 0;

            Button btnSecondary = new Button();
            btnSecondary.Text = secondaryText;
            btnSecondary.DialogResult = DialogResult.No;
            btnSecondary.Location = new Point(220, 152);
            btnSecondary.Size = new Size(155, 34);
            btnSecondary.FlatStyle = FlatStyle.Flat;
            btnSecondary.FlatAppearance.BorderColor = Color.FromArgb(202, 138, 30);

            Button btnCancel = new Button();
            btnCancel.Text = cancelText;
            btnCancel.DialogResult = DialogResult.Cancel;
            btnCancel.Location = new Point(383, 152);
            btnCancel.Size = new Size(71, 34);
            btnCancel.FlatStyle = FlatStyle.Flat;

            form.Controls.Add(body);
            form.Controls.Add(btnPrimary);
            form.Controls.Add(btnSecondary);
            form.Controls.Add(btnCancel);
            form.AcceptButton = btnPrimary;
            form.CancelButton = btnCancel;

            using (form)
            {
                return form.ShowDialog();
            }
        }

        private static bool RunSetupDialog(string repoDir, bool runInstall, bool runBuild)
        {
            Form form = new Form();
            form.Text = "DeutschDeck — First-Time Setup";
            form.Size = new Size(640, 400);
            form.FormBorderStyle = FormBorderStyle.FixedDialog;
            form.MaximizeBox = false;
            form.StartPosition = FormStartPosition.CenterScreen;
            form.BackColor = Color.FromArgb(246, 241, 229);
            form.Font = new Font("Segoe UI", 9.5f);
            form.Icon = BuildTrayIcon();

            Label header = new Label();
            header.Text = runInstall
                ? "Installing dependencies and building DeutschDeck..."
                : "Building DeutschDeck web interface...";
            header.Location = new Point(20, 16);
            header.Size = new Size(585, 26);
            header.Font = new Font("Segoe UI", 10.5f, FontStyle.Bold);
            header.ForeColor = Color.FromArgb(15, 76, 53);

            ProgressBar bar = new ProgressBar();
            bar.Location = new Point(20, 48);
            bar.Size = new Size(585, 16);
            bar.Style = ProgressBarStyle.Marquee;

            TextBox logBox = new TextBox();
            logBox.Multiline = true;
            logBox.ReadOnly = true;
            logBox.ScrollBars = ScrollBars.Vertical;
            logBox.Location = new Point(20, 76);
            logBox.Size = new Size(585, 232);
            logBox.BackColor = Color.FromArgb(18, 30, 25);
            logBox.ForeColor = Color.FromArgb(232, 228, 214);
            logBox.Font = new Font("Consolas", 8.5f);

            Button closeBtn = new Button();
            closeBtn.Text = "Close";
            closeBtn.Enabled = false;
            closeBtn.Location = new Point(515, 318);
            closeBtn.Size = new Size(90, 32);
            closeBtn.DialogResult = DialogResult.Cancel;

            form.Controls.Add(header);
            form.Controls.Add(bar);
            form.Controls.Add(logBox);
            form.Controls.Add(closeBtn);

            bool succeeded = false;
            string npmCmd = FindNpmCmd();

            form.Shown += delegate
            {
                ThreadPool.QueueUserWorkItem(delegate
                {
                    Action<string> appendLine = delegate(string line)
                    {
                        if (string.IsNullOrEmpty(line)) return;
                        try
                        {
                            form.BeginInvoke(new MethodInvoker(delegate
                            {
                                logBox.AppendText(line + Environment.NewLine);
                            }));
                        }
                        catch { }
                    };

                    bool ok = true;
                    if (runInstall)
                    {
                        appendLine("> " + npmCmd + " ci");
                        ok = RunCommandCapture(npmCmd, "ci", repoDir, appendLine) == 0;
                    }
                    if (ok && runBuild)
                    {
                        appendLine("> " + npmCmd + " run build");
                        ok = RunCommandCapture(npmCmd, "run build", repoDir, appendLine) == 0;
                    }

                    succeeded = ok;
                    try
                    {
                        form.BeginInvoke(new MethodInvoker(delegate
                        {
                            bar.Style = ProgressBarStyle.Blocks;
                            bar.Value = ok ? 100 : 0;
                            if (ok)
                            {
                                header.Text = "Setup complete. Launching DeutschDeck...";
                                form.DialogResult = DialogResult.OK;
                                form.Close();
                            }
                            else
                            {
                                header.Text = "Setup failed. Review output above.";
                                header.ForeColor = Color.FromArgb(168, 38, 38);
                                closeBtn.Enabled = true;
                            }
                        }));
                    }
                    catch { }
                });
            };

            using (form)
            {
                form.ShowDialog();
            }
            return succeeded;
        }

        private static int RunCommandCapture(string fileName, string arguments, string workingDir, Action<string> onLine)
        {
            try
            {
                ProcessStartInfo psi = new ProcessStartInfo(fileName, arguments);
                psi.WorkingDirectory = workingDir;
                psi.UseShellExecute = false;
                psi.CreateNoWindow = true;
                psi.RedirectStandardOutput = true;
                psi.RedirectStandardError = true;

                using (Process p = new Process())
                {
                    p.StartInfo = psi;
                    p.OutputDataReceived += delegate(object s, DataReceivedEventArgs e) { if (onLine != null) onLine(e.Data); };
                    p.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e) { if (onLine != null) onLine(e.Data); };
                    p.Start();
                    p.BeginOutputReadLine();
                    p.BeginErrorReadLine();
                    p.WaitForExit();
                    return p.ExitCode;
                }
            }
            catch (Exception ex)
            {
                if (onLine != null) onLine("ERROR: " + ex.Message);
                return -1;
            }
        }

        private static void ReportError(string message)
        {
            LogApp("ERROR: " + message.Replace("\n", " | "));
            if (_headless)
            {
                Console.Error.WriteLine("ERROR: " + message);
            }
            else
            {
                MessageBox.Show(message, "DeutschDeck", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private static void LogApp(string line)
        {
            lock (_logLock)
            {
                try
                {
                    File.AppendAllText(_appLogFile, DateTime.Now.ToString("s") + " " + line + Environment.NewLine);
                }
                catch { }
            }
        }

        private static void AppendServerLog(string line)
        {
            lock (_logLock)
            {
                try
                {
                    File.AppendAllText(_serverLogFile, line + Environment.NewLine);
                }
                catch { }
            }
        }

        private static string ReadTail(string filePath, int lineCount)
        {
            try
            {
                if (!File.Exists(filePath) || lineCount <= 0) return "(no log file)";
                using (FileStream fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                {
                    if (fs.Length == 0) return "";
                    const int chunkSize = 4096;
                    long pos = fs.Length;
                    int newlineCount = 0;
                    List<byte[]> chunks = new List<byte[]>();
                    byte[] scratch = new byte[chunkSize];

                    while (pos > 0 && newlineCount <= lineCount)
                    {
                        int toRead = (int)Math.Min(chunkSize, pos);
                        pos -= toRead;
                        fs.Seek(pos, SeekOrigin.Begin);
                        int read = fs.Read(scratch, 0, toRead);
                        if (read <= 0) break;
                        byte[] copy = new byte[read];
                        Buffer.BlockCopy(scratch, 0, copy, 0, read);
                        chunks.Add(copy);
                        for (int i = read - 1; i >= 0; i--)
                        {
                            if (copy[i] == (byte)'\n')
                            {
                                newlineCount++;
                                if (newlineCount > lineCount) break;
                            }
                        }
                    }

                    int total = 0;
                    for (int i = 0; i < chunks.Count; i++) total += chunks[i].Length;
                    byte[] combined = new byte[total];
                    int offset = 0;
                    for (int i = chunks.Count - 1; i >= 0; i--)
                    {
                        Buffer.BlockCopy(chunks[i], 0, combined, offset, chunks[i].Length);
                        offset += chunks[i].Length;
                    }

                    string text = Encoding.UTF8.GetString(combined);
                    string[] lines = text.Split(new string[] { "\r\n", "\n" }, StringSplitOptions.None);
                    int end = lines.Length;
                    while (end > 0 && lines[end - 1].Length == 0) end--;
                    int start = Math.Max(0, end - lineCount);
                    StringBuilder sb = new StringBuilder();
                    for (int i = start; i < end; i++)
                    {
                        sb.AppendLine(lines[i]);
                    }
                    return sb.ToString().Trim();
                }
            }
            catch
            {
                return "(unable to read log file)";
            }
        }
    }
}
