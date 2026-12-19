using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Win32;

namespace BuildSmartInstaller
{
    static class Program
    {
        private const string BaseUrl = "https://buildsmart-pc.vercel.app/";

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Auto)]
        private class MEMORYSTATUSEX
        {
            public uint dwLength;
            public uint dwMemoryLoad;
            public ulong ullTotalPhys;
            public ulong ullAvailPhys;
            public ulong ullTotalPageFile;
            public ulong ullAvailPageFile;
            public ulong ullTotalVirtual;
            public ulong ullAvailVirtual;
            public ulong ullAvailExtendedVirtual;
            public MEMORYSTATUSEX() { dwLength = (uint)Marshal.SizeOf(typeof(MEMORYSTATUSEX)); }
        }

        [DllImport("kernel32.dll", CharSet = CharSet.Auto, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool GlobalMemoryStatusEx([In, Out] MEMORYSTATUSEX lpBuffer);

        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            foreach (var a in args)
            {
                if (a.Equals("--launch", StringComparison.OrdinalIgnoreCase))
                {
                    LaunchDesktopApp();
                    return;
                }
            }

            Application.Run(new InstallerForm());
        }

        private static string GetCpuName()
        {
            try
            {
                using (var key = Registry.LocalMachine.OpenSubKey(@"HARDWARE\DESCRIPTION\System\CentralProcessor\0"))
                {
                    var val = key != null ? key.GetValue("ProcessorNameString") as string : null;
                    if (!string.IsNullOrWhiteSpace(val)) return val.Trim();
                }
            }
            catch { }
            return "Windows x64 Processor";
        }

        private static void GetRamGb(out int totalGb, out double freeGb)
        {
            totalGb = 16;
            freeGb = 8.0;
            try
            {
                var mem = new MEMORYSTATUSEX();
                if (GlobalMemoryStatusEx(mem))
                {
                    totalGb = (int)Math.Round(mem.ullTotalPhys / (1024.0 * 1024.0 * 1024.0));
                    freeGb = Math.Round(mem.ullAvailPhys / (1024.0 * 1024.0 * 1024.0), 1);
                }
            }
            catch { }
        }

        public static string BuildLaunchUrl()
        {
            int totalRam;
            double freeRam;
            GetRamGb(out totalRam, out freeRam);
            string cpu = Uri.EscapeDataString(GetCpuName());
            string host = Uri.EscapeDataString(Environment.MachineName);
            string os = Uri.EscapeDataString("Windows " + Environment.OSVersion.Version.Major + " x64");
            int cores = Environment.ProcessorCount;
            return string.Format(
                "{0}?bs_desktop=pro&host={1}&cpu={2}&cores={3}&ram={4}&free={5}&os={6}",
                BaseUrl, host, cpu, cores, totalRam, freeRam.ToString(System.Globalization.CultureInfo.InvariantCulture), os
            );
        }

        public static void InstallShortcuts()
        {
            string installDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "BuildSmart"
            );
            Directory.CreateDirectory(installDir);
            string targetExe = Path.Combine(installDir, "BuildSmartDesktop.exe");
            string currentExe = Process.GetCurrentProcess().MainModule.FileName;

            if (!string.Equals(currentExe, targetExe, StringComparison.OrdinalIgnoreCase))
            {
                File.Copy(currentExe, targetExe, true);
            }

            CreateShortcut(
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "BuildSmart Desktop Pro 2026.lnk"),
                targetExe,
                "--launch",
                "BuildSmart Desktop Pro — 3D Hardware Lab & PC Builder (Dec 2026)"
            );

            CreateShortcut(
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "BuildSmart Desktop Pro 2026.lnk"),
                targetExe,
                "--launch",
                "BuildSmart Desktop Pro — 3D Hardware Lab & PC Builder (Dec 2026)"
            );
        }

        private static void CreateShortcut(string shortcutPath, string targetPath, string arguments, string description)
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                dynamic shell = Activator.CreateInstance(shellType);
                dynamic shortcut = shell.CreateShortcut(shortcutPath);
                shortcut.TargetPath = targetPath;
                shortcut.Arguments = arguments;
                shortcut.WorkingDirectory = Path.GetDirectoryName(targetPath);
                shortcut.Description = description;
                shortcut.Save();
            }
            catch { }
        }

        private static string FindChromiumAppHost()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe")
            };
            foreach (var c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        public static void LaunchDesktopApp()
        {
            string url = BuildLaunchUrl();
            string hostBrowser = FindChromiumAppHost();
            if (hostBrowser != null)
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = hostBrowser,
                    Arguments = string.Format("--app=\"{0}\" --window-size=1440,920", url),
                    UseShellExecute = false
                });
            }
            else
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = url,
                    UseShellExecute = true
                });
            }
        }
    }

    public class InstallerForm : Form
    {
        private Button installBtn;
        private Button launchOnlyBtn;
        private Label statusLabel;

        public InstallerForm()
        {
            Text = "BuildSmart Desktop Pro 2026 — Direct Installer";
            Size = new Size(520, 340);
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            BackColor = Color.FromArgb(11, 13, 16);
            ForeColor = Color.White;

            var badge = new Label
            {
                Text = "XBOX-STYLE HARDWARE OS  •  DECEMBER 2026  •  v2.7.0",
                ForeColor = Color.FromArgb(34, 197, 94),
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                Location = new Point(28, 24),
                AutoSize = true
            };

            var title = new Label
            {
                Text = "BuildSmart Desktop Pro (.EXE)",
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 18f, FontStyle.Bold),
                Location = new Point(26, 48),
                AutoSize = true
            };

            var desc = new Label
            {
                Text = "Direct 1-Click Windows Installation:\n\n" +
                       "  • Unlocks Full 3D Hardware Disassembly Lab (RTX 50, RX 9000, Xeon, Athlon)\n" +
                       "  • Removable cooling fans, peeling warranty seals, IHS delid & thermal vision\n" +
                       "  • Live local Windows CPU & RAM telemetry + Desktop & Start Menu shortcuts",
                ForeColor = Color.FromArgb(203, 213, 225),
                Font = new Font("Segoe UI", 9.5f),
                Location = new Point(28, 96),
                Size = new Size(460, 105)
            };

            statusLabel = new Label
            {
                Text = "Ready to install to %LOCALAPPDATA%\\BuildSmart",
                ForeColor = Color.FromArgb(148, 163, 184),
                Font = new Font("Consolas", 8.5f),
                Location = new Point(28, 208),
                Size = new Size(460, 22)
            };

            installBtn = new Button
            {
                Text = "Install & Launch BuildSmart Pro",
                BackColor = Color.FromArgb(34, 197, 94),
                ForeColor = Color.Black,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 10.5f, FontStyle.Bold),
                Location = new Point(28, 240),
                Size = new Size(275, 42),
                Cursor = Cursors.Hand
            };
            installBtn.FlatAppearance.BorderSize = 0;
            installBtn.Click += OnInstallClick;

            launchOnlyBtn = new Button
            {
                Text = "Portable Launch",
                BackColor = Color.FromArgb(30, 41, 59),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Location = new Point(315, 240),
                Size = new Size(165, 42),
                Cursor = Cursors.Hand
            };
            launchOnlyBtn.FlatAppearance.BorderColor = Color.FromArgb(71, 85, 105);
            launchOnlyBtn.Click += (s, e) =>
            {
                Program.LaunchDesktopApp();
                Close();
            };

            Controls.Add(badge);
            Controls.Add(title);
            Controls.Add(desc);
            Controls.Add(statusLabel);
            Controls.Add(installBtn);
            Controls.Add(launchOnlyBtn);
        }

        private void OnInstallClick(object sender, EventArgs e)
        {
            try
            {
                installBtn.Enabled = false;
                statusLabel.ForeColor = Color.FromArgb(34, 197, 94);
                statusLabel.Text = "Installing shortcuts & reading host PC telemetry...";
                Application.DoEvents();

                Program.InstallShortcuts();
                statusLabel.Text = "Installed! Launching BuildSmart Desktop Pro...";
                Application.DoEvents();

                Program.LaunchDesktopApp();
                Close();
            }
            catch (Exception ex)
            {
                installBtn.Enabled = true;
                statusLabel.ForeColor = Color.FromArgb(248, 113, 113);
                statusLabel.Text = "Error: " + ex.Message;
            }
        }
    }
}
