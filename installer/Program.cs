using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Windows.Forms;

[assembly: AssemblyTitle("昊好读安装程序")]
[assembly: AssemblyProduct("昊好读")]
[assembly: AssemblyDescription("小学语文课件工具 · 离线安装包")]
[assembly: AssemblyVersion("0.2.0.0")]
[assembly: AssemblyFileVersion("0.2.0.0")]

// This program installs data and shortcuts only. No services, registry changes or background tasks.
internal sealed class Installation
{
    internal const string Version = "0.2.0";
    const string Product = "昊好读 · 小学语文离线课件";
    const string Marker = "Haodu-Offline-Installation-1";
    internal readonly string Folder, Page, IconPath, Info;
    readonly string[] links;

    internal Installation(string local, string desktop, string programs)
    {
        foreach (string root in new [] {local, desktop, programs})
            if (String.IsNullOrWhiteSpace(root) || !Path.IsPathRooted(root))
                throw new IOException("未找到个人应用、桌面或开始菜单文件夹。");
        Folder = Path.Combine(local, "Haodu");
        Page = Path.Combine(Folder, "昊好读.html");
        IconPath = Path.Combine(Folder, "Haodu.ico");
        Info = Path.Combine(Folder, "安装与卸载.txt");
        links = new [] {Path.Combine(desktop, "昊好读.lnk"), Path.Combine(programs, "昊好读.lnk")};
    }

    internal bool Installed { get { return File.Exists(Info) && !IsRedirected(Folder) && !IsRedirected(Info)
        && new FileInfo(Info).Length < 8192 && File.ReadAllText(Info).StartsWith(Marker + "\r\n"); } }

    static bool IsRedirected(string path)
    {
        try { return (File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0; }
        catch (FileNotFoundException) { return false; }
        catch (DirectoryNotFoundException) { return false; }
    }

    static string Digest(byte[] data)
    {
        using (var hash = SHA256.Create()) return Convert.ToBase64String(hash.ComputeHash(data));
    }

    static byte[] Resource(string name)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
        using (var buffer = new MemoryStream()) {
            if (s == null || s.Length == 0) throw new IOException("安装包不完整，请重新下载。");
            s.CopyTo(buffer);
            return buffer.ToArray();
        }
    }

    static IOException Conflict(string path)
    {
        return new IOException("为保留您已有的文件，操作已停止。请将下列文件移到其他位置后重试。\n\n" + path);
    }

    void CheckPayload(string path, string expected)
    {
        if (IsRedirected(path) || Directory.Exists(path)) throw Conflict(path);
        if (!File.Exists(path)) return;
        if (expected == null || new FileInfo(path).Length > 64L*1024*1024 ||
            Digest(File.ReadAllBytes(path)) != expected) throw Conflict(path);
    }

    void Preflight()
    {
        if (IsRedirected(Folder) || File.Exists(Folder) || IsRedirected(Info) || Directory.Exists(Info))
            throw Conflict(Folder);
        if (File.Exists(Info) && !Installed) throw Conflict(Info);
        string[] saved = Installed ? File.ReadAllLines(Info) : new string[0];
        CheckPayload(Page, saved.Length > 2 ? saved[1] : null);
        CheckPayload(IconPath, saved.Length > 2 ? saved[2] : null);
        foreach (string link in links) {
            if (Directory.Exists(link) || IsRedirected(link)) throw Conflict(link);
            if (File.Exists(link) && (!Installed || !Shortcut(link, false))) throw Conflict(link);
        }
    }

    bool Shortcut(string path, bool create)
    {
        // In-process Windows shell API. This does not start a command interpreter.
        dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell", true));
        dynamic item = null;
        try {
            item = shell.CreateShortcut(path);
            if (create) {
                item.TargetPath = Page;
                item.WorkingDirectory = Folder;
                item.IconLocation = IconPath + ",0";
                item.Description = Product;
                item.Save();
            }
            return String.Equals((string)item.TargetPath, Page, StringComparison.OrdinalIgnoreCase)
                && (string)item.Description == Product && String.IsNullOrEmpty((string)item.Arguments);
        }
        finally {
            if (item != null) Marshal.FinalReleaseComObject(item);
            Marshal.FinalReleaseComObject(shell);
        }
    }

    // Create a complete temporary file first. A failed write must leave the previous file in place.
    static void Write(string path, byte[] bytes)
    {
        string temp = Path.Combine(Path.GetDirectoryName(path), Guid.NewGuid().ToString("N") + ".tmp");
        try {
            using (var stream = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                stream.Write(bytes, 0, bytes.Length);
            if (File.Exists(path)) File.Replace(temp, path, null);
            else File.Move(temp, path);
        }
        finally { if (File.Exists(temp)) File.Delete(temp); }
    }

    internal void Install()
    {
        Preflight();
        byte[] page = Resource("app.html"), icon = Resource("app.ico");
        string info = Marker + "\r\n" + Digest(page) + "\r\n" + Digest(icon) +
            "\r\n\r\n昊好读 " + Version + "\r\n双击桌面或开始菜单中的“昊好读”即可使用。\r\n" +
            "再次运行安装包可以更新或卸载。卸载不会删除草稿、课件或素材。\r\n" +
            "也可手动移除桌面和开始菜单中的“昊好读”快捷方式，再移除本目录中的" +
            "“昊好读.html”、“Haodu.ico”和本说明。请保留个人文件。\r\n";
        var previous = new Dictionary<string, byte[]>();
        var created = new List<string>();
        Directory.CreateDirectory(Folder);
        try {
            foreach (var entry in new Dictionary<string,byte[]> {
                {Page, page}, {IconPath, icon}, {Info, Encoding.UTF8.GetBytes(info)}
            }) {
                byte[] old = File.Exists(entry.Key) ? File.ReadAllBytes(entry.Key) : null;
                Write(entry.Key, entry.Value);
                previous.Add(entry.Key, old);
            }
            foreach (string link in links) {
                if (File.Exists(link)) continue;
                string dir = Path.GetDirectoryName(link);
                Directory.CreateDirectory(dir);
                string pending = Path.Combine(dir, Guid.NewGuid().ToString("N") + ".lnk");
                try {
                    if (!Shortcut(pending,true)) throw new IOException("未能创建快捷方式。");
                    File.Move(pending,link);
                    created.Add(link);
                }
                finally { if (File.Exists(pending)) File.Delete(pending); }
            }
        }
        catch {
            foreach (string path in created) File.Delete(path);
            foreach (var item in previous) {
                if (item.Value == null) File.Delete(item.Key);
                else Write(item.Key, item.Value);
            }
            throw;
        }
    }

    internal void Remove()
    {
        if (!Installed) throw new IOException("未找到本安装包创建的昊好读。");
        Preflight();
        foreach (string path in links) if (File.Exists(path)) File.Delete(path);
        // Never recursively remove a folder. Personal drafts may be in this directory.
        File.Delete(Page);
        File.Delete(IconPath);
        File.Delete(Info);
        if (Directory.GetFileSystemEntries(Folder).Length == 0) Directory.Delete(Folder, false);
    }
}

internal sealed class SetupWindow : Form
{
    readonly Installation install;
    readonly Label title = new Label(), body = new Label(), hint = new Label();
    readonly Button main = new Button(), cancel = new Button(), remove = new Button();
    readonly Color green = Color.FromArgb(23,74,56);
    bool ready;

    void Add(Control c, string text, int x, int y, int width, int height, float size, bool bold)
    {
        c.Text = text;
        c.Font = new Font("Microsoft YaHei UI", size, bold ? FontStyle.Bold : FontStyle.Regular);
        c.SetBounds(x,y,width,height);
        c.ForeColor = green;
        var b = c as Button;
        if (b != null) {
            b.FlatStyle = FlatStyle.Flat;
            b.FlatAppearance.BorderSize = 0;
            b.Cursor = Cursors.Hand;
        }
        Controls.Add(c);
    }

    internal SetupWindow(Installation installation)
    {
        install = installation;
        bool upgrade = install.Installed;
        SuspendLayout();
        Text = "昊好读 · 离线安装";
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(250,248,240);
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        ClientSize = new Size(512,300);
        MaximizeBox = MinimizeBox = false;
        AutoScaleDimensions = new SizeF(96F,96F);
        AutoScaleMode = AutoScaleMode.Dpi;
        var picture = new PictureBox {Image=Icon.ToBitmap(), SizeMode=PictureBoxSizeMode.Zoom};
        picture.SetBounds(30,26,50,50);
        Controls.Add(picture);
        Add(title, upgrade ? "更新昊好读" : "安装昊好读", 94,20,390,39,18,true);
        Add(new Label(), "小学语文课件工具    v" + Installation.Version, 96,58,376,28,10,false);
        Add(body, (upgrade?"更新后，原有的草稿和课件会保留。":"安装后，在桌面双击“昊好读”即可开始备课。") +
            "\n也可以从开始菜单打开，断网时照常使用。", 32,105,458,65,11,false);
        Add(hint,"只为当前账户安装在 %LocalAppData%\\Haodu",32,178,452,30,10,false);
        hint.ForeColor = Color.FromArgb(79,100,92);
        Add(remove,"卸载",26,228,74,42,10,false);
        remove.ForeColor = Color.FromArgb(146,55,44);
        remove.Visible=upgrade;
        Add(cancel,"取消",235,228,83,42,11,false);
        Add(main,upgrade?"更新并修复":"立即安装",326,226,152,46,11,true);
        main.BackColor=green;
        main.ForeColor=Color.White;
        AcceptButton=main;
        CancelButton=cancel;
        cancel.Click += delegate { Close(); };
        main.Click += delegate { Run(false); };
        remove.Click += delegate { Run(true); };
        ResumeLayout(false);
    }

    void Run(bool uninstall)
    {
        if (uninstall && MessageBox.Show(this,"移除昊好读和两个快捷方式？\n草稿、课件及素材会保留。",
            "确认卸载", MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
        try {
            if (uninstall) {
                install.Remove();
                MessageBox.Show(this,"昊好读已卸载，个人文件已保留。","完成");
                Close();
            } else if (ready) {
                Process.Start(new ProcessStartInfo(install.Page) {UseShellExecute=true});
                Close();
            } else {
                install.Install();
                ready=true;
                title.Text="安装完成";
                body.Text="下次双击桌面上的“昊好读”即可使用。\n请使用 Edge 或 Chrome 浏览器打开课件工具。";
                hint.Text="需要更新或卸载时，请再次运行安装包。";
                main.Text="开始备课";
                cancel.Text="完成";
                remove.Visible=false;
            }
        }
        catch (Exception ex) {
            MessageBox.Show(this,ex.Message,ready?"请用浏览器打开桌面快捷方式":"未完成操作",MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try {
            var install = new Installation(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                Environment.GetFolderPath(Environment.SpecialFolder.Programs));
            Application.Run(new SetupWindow(install));
        }
        catch (Exception ex) { MessageBox.Show(ex.Message, "昊好读", MessageBoxButtons.OK, MessageBoxIcon.Warning); }
    }
}
