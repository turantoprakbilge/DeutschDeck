using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace DeutschDeckScreensaver
{
    internal static class Program
    {
        private const string MutexName = "Global\\DeutschDeck_ScreenDeck_Active";

        [DllImport("user32.dll")]
        private static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);

        [DllImport("user32.dll")]
        private static extern bool GetClientRect(IntPtr hWnd, out RECT lpRect);

        [DllImport("user32.dll")]
        private static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);

        [DllImport("user32.dll")]
        private static extern int GetWindowLong(IntPtr hWnd, int nIndex);

        [DllImport("user32.dll")]
        private static extern bool SetForegroundWindow(IntPtr hWnd);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
        private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll")]
        private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [StructLayout(LayoutKind.Sequential)]
        private struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;
        }

        private const int GWL_STYLE = -16;
        private const int WS_CHILD = 0x40000000;

        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            string firstArg = args.Length > 0 ? args[0].Trim().ToLowerInvariant() : "/s";
            string secondArg = args.Length > 1 ? args[1].Trim() : null;

            if (firstArg.StartsWith("/c"))
            {
                ShowConfigDialog();
                return;
            }

            if (firstArg.StartsWith("/p"))
            {
                IntPtr previewHwnd = IntPtr.Zero;
                string hwndStr = firstArg.Contains(":") ? firstArg.Substring(firstArg.IndexOf(':') + 1) : secondArg;
                long parsed;
                if (!string.IsNullOrEmpty(hwndStr) && long.TryParse(hwndStr, out parsed))
                {
                    previewHwnd = new IntPtr(parsed);
                }
                if (previewHwnd != IntPtr.Zero)
                {
                    Application.Run(new PreviewForm(previewHwnd));
                }
                return;
            }

            RunScreenDeck();
        }

        private static string FindDeckHtml()
        {
            string exeDir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location) ?? "";
            string[] candidates = new string[]
            {
                Path.GetFullPath(Path.Combine(exeDir, "..", "wallpaper", "deutschdeck-b1-screendeck", "index.html")),
                Path.Combine(exeDir, "screendeck", "index.html"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DeutschDeck", "screendeck", "index.html")
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        private static string FindEdgeExe()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Microsoft", "Edge", "Application", "msedge.exe")
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        private static void RunScreenDeck()
        {
            bool createdNew;
            using (Mutex mutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew) return;

                string deckPath = FindDeckHtml();
                string edgeExe = FindEdgeExe();
                if (deckPath == null || edgeExe == null)
                {
                    Application.Run(new FallbackDeckForm());
                    return;
                }

                string fileUri = new Uri(deckPath).AbsoluteUri;
                string profileRoot = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "DeutschDeck",
                    "ScreenDeckProfiles"
                );
                Directory.CreateDirectory(profileRoot);

                Screen[] screens = Screen.AllScreens;
                if (screens.Length == 0) return;

                List<Process> spawned = new List<Process>();
                try
                {
                    for (int i = 0; i < screens.Length; i++)
                    {
                        Screen scr = screens[i];
                        string profileDir = Path.Combine(profileRoot, "monitor-" + i);
                        Directory.CreateDirectory(profileDir);

                        string url = fileUri + "?seed=" + (i * 7 + (DateTime.Now.Minute % 17));
                        string edgeArgs = string.Format(
                            "--user-data-dir=\"{0}\" --app=\"{1}\" --kiosk --edge-kiosk-type=fullscreen " +
                            "--window-position={2},{3} --window-size={4},{5} " +
                            "--no-first-run --no-default-browser-check --disable-session-crashed-bubble " +
                            "--disable-infobars --disable-features=Translate,msEdgeSidebarV2 " +
                            "--autoplay-policy=no-user-gesture-required",
                            profileDir,
                            url,
                            scr.Bounds.X,
                            scr.Bounds.Y,
                            scr.Bounds.Width,
                            scr.Bounds.Height
                        );

                        ProcessStartInfo psi = new ProcessStartInfo
                        {
                            FileName = edgeExe,
                            Arguments = edgeArgs,
                            UseShellExecute = false
                        };
                        Process proc = Process.Start(psi);
                        if (proc != null) spawned.Add(proc);
                    }

                    if (spawned.Count == 0) return;

                    // Focus primary window shortly after spawn
                    Thread.Sleep(900);
                    foreach (Process p in spawned)
                    {
                        try
                        {
                            if (!p.HasExited && p.MainWindowHandle != IntPtr.Zero)
                            {
                                SetForegroundWindow(p.MainWindowHandle);
                                break;
                            }
                        }
                        catch { }
                    }

                    // Poll until user exits ANY screen window (Esc / Q / Double-click / Alt+F4)
                    bool shouldExit = false;
                    while (!shouldExit)
                    {
                        Thread.Sleep(250);
                        int aliveCount = 0;
                        HashSet<uint> alivePids = new HashSet<uint>();
                        foreach (Process p in spawned)
                        {
                            try
                            {
                                if (!p.HasExited)
                                {
                                    aliveCount++;
                                    alivePids.Add((uint)p.Id);
                                }
                            }
                            catch { }
                        }

                        if (aliveCount == 0) break;

                        bool foundExitTitle = false;
                        EnumWindows(delegate(IntPtr hWnd, IntPtr lParam)
                        {
                            uint pid;
                            GetWindowThreadProcessId(hWnd, out pid);
                            if (pid == 0) return true;
                            StringBuilder sb = new StringBuilder(128);
                            if (GetWindowText(hWnd, sb, sb.Capacity) > 0)
                            {
                                string title = sb.ToString();
                                if (title.Contains("DEUTSCHDECK_EXIT"))
                                {
                                    foundExitTitle = true;
                                    return false;
                                }
                            }
                            return true;
                        }, IntPtr.Zero);

                        if (foundExitTitle || aliveCount < spawned.Count)
                        {
                            shouldExit = true;
                        }
                    }
                }
                finally
                {
                    foreach (Process p in spawned)
                    {
                        try
                        {
                            if (!p.HasExited)
                            {
                                p.CloseMainWindow();
                                if (!p.WaitForExit(1200))
                                {
                                    p.Kill();
                                }
                            }
                        }
                        catch { }
                    }
                }
            }
        }

        private static void ShowConfigDialog()
        {
            Form f = new Form
            {
                Text = "DeutschDeck · B1 Ambient Screen-Deck",
                Size = new Size(460, 260),
                StartPosition = FormStartPosition.CenterScreen,
                FormBorderStyle = FormBorderStyle.FixedDialog,
                MaximizeBox = false,
                MinimizeBox = false,
                BackColor = Color.FromArgb(18, 18, 22),
                ForeColor = Color.FromArgb(244, 241, 234),
                Font = new Font("Segoe UI", 9.5f)
            };

            Label lblTitle = new Label
            {
                Text = "B1 Learning Nuggets Ekran Koruyucusu",
                Font = new Font("Segoe UI", 13f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(22, 20)
            };

            Label lblDesc = new Label
            {
                Text =
                    "Bilgisayar boşta kaldığında tüm monitörlerde dev yazılı,\n" +
                    "uzaktan (3-4m) okunabilen pasif telc Deutsch B1 slaytlarını gösterir.\n\n" +
                    "• Space: Durdur / Devam   • ← / →: Önceki / Sonraki\n" +
                    "• Esc / Q / Çift Tık: Kapat ve masaüstüne dön\n" +
                    "• Fareyi oynatınca alt kontrol çubuğu görünür",
                Location = new Point(22, 58),
                Size = new Size(405, 110),
                ForeColor = Color.FromArgb(196, 190, 178)
            };

            Button btnTest = new Button
            {
                Text = "Şimdi Test Et",
                Location = new Point(22, 176),
                Size = new Size(140, 34),
                BackColor = Color.FromArgb(255, 87, 34),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat
            };
            btnTest.FlatAppearance.BorderSize = 0;
            btnTest.Click += delegate
            {
                f.Hide();
                RunScreenDeck();
                f.Close();
            };

            Button btnClose = new Button
            {
                Text = "Tamam",
                Location = new Point(318, 176),
                Size = new Size(105, 34),
                BackColor = Color.FromArgb(40, 40, 46),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat
            };
            btnClose.FlatAppearance.BorderSize = 0;
            btnClose.Click += delegate { f.Close(); };

            f.Controls.Add(lblTitle);
            f.Controls.Add(lblDesc);
            f.Controls.Add(btnTest);
            f.Controls.Add(btnClose);
            Application.Run(f);
        }

        private class PreviewForm : Form
        {
            public PreviewForm(IntPtr previewHwnd)
            {
                RECT rect;
                GetClientRect(previewHwnd, out rect);
                SetParent(Handle, previewHwnd);
                SetWindowLong(Handle, GWL_STYLE, GetWindowLong(Handle, GWL_STYLE) | WS_CHILD);
                Location = new Point(0, 0);
                Size = new Size(Math.Max(100, rect.Right - rect.Left), Math.Max(80, rect.Bottom - rect.Top));
                BackColor = Color.FromArgb(8, 8, 10);
                DoubleBuffered = true;

                Label lbl = new Label
                {
                    Dock = DockStyle.Fill,
                    TextAlign = ContentAlignment.MiddleCenter,
                    ForeColor = Color.FromArgb(255, 112, 67),
                    Font = new Font("Segoe UI", 9f, FontStyle.Bold),
                    Text = "B1 Screen-Deck\nJe früher ... desto"
                };
                Controls.Add(lbl);
            }
        }

        private class FallbackDeckForm : Form
        {
            public FallbackDeckForm()
            {
                FormBorderStyle = FormBorderStyle.None;
                WindowState = FormWindowState.Maximized;
                BackColor = Color.FromArgb(8, 8, 10);
                ForeColor = Color.FromArgb(244, 241, 234);
                KeyPreview = true;
                KeyDown += delegate { Close(); };
                Click += delegate { Close(); };

                Label lbl = new Label
                {
                    Dock = DockStyle.Fill,
                    TextAlign = ContentAlignment.MiddleCenter,
                    Font = new Font("Georgia", 28f, FontStyle.Bold),
                    Text = "B1 Screen-Deck\n\nwallpaper/deutschdeck-b1-screendeck/index.html\nbulunamadı."
                };
                Controls.Add(lbl);
            }
        }
    }
}
