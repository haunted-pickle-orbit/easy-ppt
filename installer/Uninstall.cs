using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("卸载昊好读")]
[assembly: AssemblyProduct("昊好读")]
[assembly: AssemblyVersion("0.3.0.0")]
[assembly: AssemblyFileVersion("0.3.0.0")]

internal static class RemoveDesktop
{
    [STAThread]
    static void Main(string[] args)
    {
        Application.EnableVisualStyles();
        try {
            string local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string source=Path.Combine(local,"Haodu",Installation.Uninstaller);
            // Windows locks the running executable. Use a small temporary copy so that the original
            // can be removed along with the rest of the managed files.
            if(String.Equals(Application.ExecutablePath,source,StringComparison.OrdinalIgnoreCase)) {
                string copy=Path.Combine(Path.GetTempPath(),"Haodu-Uninstall-"+Guid.NewGuid().ToString("N")+".exe");
                File.Copy(source,copy,false);
                Process.Start(new ProcessStartInfo(copy){UseShellExecute=false});
                return;
            }
            if (MessageBox.Show("确认卸载昊好读？\n\n只移除程序、快捷方式和安装记录。个人课件、草稿和本机自动恢复数据均会保留。",
                "卸载昊好读",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes) return;
            var installation=new Installation(local,
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                Environment.GetFolderPath(Environment.SpecialFolder.Programs),new InstalledApps().Update);
            installation.Remove();
            MessageBox.Show("昊好读已卸载，个人文件已保留。","完成");
        }
        catch(Exception ex) {MessageBox.Show(ex.Message,"未能卸载",MessageBoxButtons.OK,MessageBoxIcon.Warning);}
    }
}
