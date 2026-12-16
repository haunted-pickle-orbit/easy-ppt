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
[assembly: AssemblyDescription("小学语文课件工具 · Windows 桌面安装包")]
[assembly: AssemblyVersion("0.3.0.0")]
[assembly: AssemblyFileVersion("0.3.0.0")]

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
        Text = "昊好读 · 桌面版安装";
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
        Add(body, (upgrade?"更新后，原有的草稿和课件会保留。":"安装后，双击桌面的“昊好读”开始备课。") +
            "\n缺少微软 WebView2 时，首次打开需联网补装。", 32,105,458,65,11,false);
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
                Process.Start(new ProcessStartInfo(install.App) {UseShellExecute=true});
                Close();
            } else {
                main.Enabled=cancel.Enabled=remove.Enabled=false; UseWaitCursor=true; try {install.Install();} finally {main.Enabled=cancel.Enabled=remove.Enabled=true; UseWaitCursor=false;}
                ready=true;
                title.Text="安装完成";
                body.Text="下次双击桌面上的“昊好读”即可使用。\n也可从开始菜单打开，不需要自己打开浏览器。";
                hint.Text="更新请重运行安装包。卸载可在 Windows 设置中操作。";
                main.Text="开始备课";
                cancel.Text="完成";
                remove.Visible=false;
            }
        }
        catch (Exception ex) {
            MessageBox.Show(this,ex.Message,ready?"请从桌面打开昊好读":"未完成操作",MessageBoxButtons.OK, MessageBoxIcon.Warning);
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
                Environment.GetFolderPath(Environment.SpecialFolder.Programs), new InstalledApps().Update);
            Application.Run(new SetupWindow(install));
        }
        catch (Exception ex) { MessageBox.Show(ex.Message, "昊好读", MessageBoxButtons.OK, MessageBoxIcon.Warning); }
    }
}
