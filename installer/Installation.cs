using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Win32;

// Only the running user's Installed apps entry is managed. No services, file associations or startup items.
internal sealed class InstalledApps
{
    const string Key = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\Haodu.Offline";
    public void Update(string folder, bool add, int size)
    {
        using (var old=Registry.CurrentUser.OpenSubKey(Key))
            if (old!=null && !String.Equals((string)old.GetValue("InstallLocation"),folder,StringComparison.OrdinalIgnoreCase))
                throw new IOException("系统中已有不同位置的昊好读安装记录，未进行覆盖。");
        if (!add) {Registry.CurrentUser.DeleteSubKey(Key,false);return;}
        using (var key=Registry.CurrentUser.CreateSubKey(Key)) {
            key.SetValue("InstallLocation",folder);
            key.SetValue("UninstallString","\""+Path.Combine(folder,Installation.Uninstaller)+"\"");
            key.SetValue("DisplayIcon","\""+Path.Combine(folder,Installation.Name)+"\",0");
            key.SetValue("DisplayVersion",Installation.Version);
            key.SetValue("EstimatedSize",size,RegistryValueKind.DWord);
            key.SetValue("NoModify",1,RegistryValueKind.DWord);
            key.SetValue("NoRepair",1,RegistryValueKind.DWord);
            key.SetValue("DisplayName","昊好读");
        }
    }
}

internal sealed class Installation
{
    internal const string Version="0.3.0", Name="昊好读.exe", Uninstaller="卸载昊好读.exe";
    const string Previous="Haodu-Offline-Installation-1", Marker="Haodu-Desktop-3";
    const string Description="昊好读 · 小学语文离线课件";
    static readonly string[] arch={"x86","x64","arm64"};
    static readonly string[] files={
        Name, Uninstaller, "Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll",
        @"x86\WebView2Loader.dll",@"x64\WebView2Loader.dll",@"arm64\WebView2Loader.dll",
        "MicrosoftEdgeWebview2Setup.exe","WebView2-LICENSE.txt","WebView2-NOTICE.txt","使用说明.txt"
    };
    readonly string folder,info;
    readonly string[] links;
    readonly Action<string,bool,int> registration;
    internal string App {get{return Path.Combine(folder,Name);}}
    internal bool Installed {get{return File.Exists(info) && !Redirected(folder) && !Redirected(info)
        && new FileInfo(info).Length<16384 && IsKnown(File.ReadAllText(info));}}
    static bool IsKnown(string text) {return text.StartsWith(Previous+"\r\n") || text.StartsWith(Marker+"\r\n");}

    internal Installation(string local,string desktop,string programs,Action<string,bool,int> apps)
    {
        foreach(string root in new[]{local,desktop,programs})
            if (String.IsNullOrWhiteSpace(root) || !Path.IsPathRooted(root))
                throw new IOException("未找到个人应用、桌面或开始菜单文件夹。");
        folder=Path.Combine(local,"Haodu");
        info=Path.Combine(folder,"安装与卸载.txt");
        links=new[]{Path.Combine(desktop,"昊好读.lnk"),Path.Combine(programs,"昊好读.lnk")};
        registration=apps;
    }

    static bool Redirected(string path)
    {
        try { return (File.GetAttributes(path) & FileAttributes.ReparsePoint)!=0; }
        catch (FileNotFoundException) {return false;}
        catch (DirectoryNotFoundException) {return false;}
    }
    static string Digest(byte[] data)
    {
        using (var hash=SHA256.Create()) return Convert.ToBase64String(hash.ComputeHash(data));
    }
    static IOException Conflict(string name)
    {
        return new IOException("此处有同名文件或内容已被改动，未覆盖个人文件。请先移走冲突文件。\n\n"+name);
    }
    bool Shortcut(string path,string target,bool create)
    {
        dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell",true));
        dynamic link=null;
        try {
            link=shell.CreateShortcut(path);
            if (create) {
                link.TargetPath=target;
                link.WorkingDirectory=folder;
                link.IconLocation=target+",0";
                link.Description=Description;
                link.Save();
            }
            return String.Equals((string)link.TargetPath,target,StringComparison.OrdinalIgnoreCase)
                && (string)link.Description==Description && String.IsNullOrEmpty((string)link.Arguments);
        }
        finally {
            if(link!=null) Marshal.FinalReleaseComObject(link);
            Marshal.FinalReleaseComObject(shell);
        }
    }

    // Keep the manifest declarative. Only the hard-coded names above can be installed or removed.
    Dictionary<string,byte[]> Preflight(bool uninstall)
    {
        if (File.Exists(folder) || Redirected(folder) || Redirected(info) || Directory.Exists(info)) throw Conflict(folder);
        foreach (string sub in arch) {
            string dir=Path.Combine(folder,sub);
            if (Redirected(dir) || File.Exists(dir)) throw Conflict(dir);
        }
        if ((File.Exists(info) || uninstall) && !Installed) throw Conflict(info);
        string[] rows=Installed ? File.ReadAllLines(info) : new string[0];
        var owned=new Dictionary<string,string>();
        bool previous=rows.Length>2 && rows[0]==Previous;
        if (previous) {
            owned.Add("昊好读.html",rows[1]);owned.Add("Haodu.ico",rows[2]);
        } else if (Installed) {
            foreach (string row in rows) {
                var pair=row.Split('|');
                if (pair.Length==2 && Array.IndexOf(files,pair[0])>=0) owned.Add(pair[0],pair[1]);
            }
            if (owned.Count!=files.Length) throw Conflict(info);
        }
        var prior=new Dictionary<string,byte[]>();
        if (Installed) prior[info]=File.ReadAllBytes(info);
        var names=new HashSet<string>(owned.Keys);
        if(!uninstall) names.UnionWith(files);
        foreach(string shortName in names) {
            string path=Path.Combine(folder,shortName);
            if (Directory.Exists(path) || Redirected(path)) throw Conflict(path);
            if(!File.Exists(path)) continue;
            if(!owned.ContainsKey(shortName) || new FileInfo(path).Length>128L*1024*1024) throw Conflict(path);
            try {
                using (var stream=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.None)) { }
            } catch(IOException) {throw new IOException("请先保存课件并关闭昊好读窗口，然后重试。");}
            byte[] bytes=File.ReadAllBytes(path);
            if (Digest(bytes)!=owned[shortName]) throw Conflict(path);
            prior.Add(path,bytes);
        }
        string target=previous?Path.Combine(folder,"昊好读.html"):App;
        foreach (string link in links) {
            if (Directory.Exists(link)||Redirected(link)) throw Conflict(link);
            if (!File.Exists(link)) continue;
            if (!Installed||!Shortcut(link,target,false)) throw Conflict(link);
            prior[link]=File.ReadAllBytes(link);
        }
        return prior;
    }

    static void Write(string path,byte[] bytes,bool exists)
    {
        string dir=Path.GetDirectoryName(path);
        Directory.CreateDirectory(dir);
        string temp=Path.Combine(dir,Guid.NewGuid().ToString("N")+".tmp");
        try {
            using(var stream=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                stream.Write(bytes,0,bytes.Length);
            if (exists) File.Replace(temp,path,null); else File.Move(temp,path);
        } finally {if(File.Exists(temp))File.Delete(temp);}
    }

    Dictionary<string,byte[]> Payload()
    {
        var result=new Dictionary<string,byte[]>();
        var marker=new StringBuilder(Marker+"\r\n");
        using (var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("program.zip"))
        using (var zip=new ZipArchive(stream,ZipArchiveMode.Read)) {
            foreach (string name in files) {
                var entry=zip.GetEntry(name.Replace('\\','/')) ?? zip.GetEntry(name);
                if(entry==null || entry.Length==0) throw new IOException("安装包不完整，请重新下载。");
                using (var source=entry.Open())
                using (var output=new MemoryStream()) {
                    source.CopyTo(output);
                    byte[] bytes=output.ToArray();
                    result.Add(Path.Combine(folder,name),bytes);
                    marker.AppendLine(name+"|"+Digest(bytes));
                }
            }
        }
        marker.AppendLine().AppendLine("昊好读 "+Version).AppendLine("请在 Windows 设置的应用列表中卸载昊好读，或重新打开安装程序。")
            .AppendLine("卸载只移除程序、快捷方式和安装记录，保留个人课件及自动恢复数据。");
        result.Add(info,Encoding.UTF8.GetBytes(marker.ToString()));
        return result;
    }

    internal void Install() {Apply(false);}
    internal void Remove() {Apply(true);}
    void Apply(bool uninstall)
    {
        var before=Preflight(uninstall);
        var next=uninstall?new Dictionary<string,byte[]>():Payload();
        var modified=new Stack<string>();
        try {
            if (!uninstall) {
                Directory.CreateDirectory(folder);
                foreach (var entry in next) {
                    Write(entry.Key,entry.Value,before.ContainsKey(entry.Key));
                    modified.Push(entry.Key);
                }
                foreach (string link in links) {
                    string temp=Path.Combine(folder,Guid.NewGuid().ToString("N")+".lnk");
                    try {
                        if(!Shortcut(temp,App,true)) throw new IOException("未能创建快捷方式。");
                        byte[] bytes=File.ReadAllBytes(temp);
                        next.Add(link,bytes);
                        Write(link,bytes,before.ContainsKey(link));
                        modified.Push(link);
                    } finally {if(File.Exists(temp))File.Delete(temp);}
                }
            }
            foreach (string path in before.Keys) if(!next.ContainsKey(path)) {
                File.Delete(path);
                modified.Push(path);
            }
            int size=0;
            foreach(byte[] blob in next.Values) size+=blob.Length;
            registration(folder,!uninstall,size/1024);
        } catch {
            while(modified.Count>0) {
                string path=modified.Pop();
                if(before.ContainsKey(path)) Write(path,before[path],File.Exists(path));
                else if(File.Exists(path)) File.Delete(path);
            }
            throw;
        }
        if(uninstall) {
            foreach(string sub in arch) RemoveEmpty(Path.Combine(folder,sub));
            RemoveEmpty(folder);
        }
    }
    static void RemoveEmpty(string path)
    {
        try {
            if(Directory.Exists(path) && !Redirected(path) && Directory.GetFileSystemEntries(path).Length==0)
                Directory.Delete(path,false);
        } catch(IOException) {} catch(UnauthorizedAccessException) {}
    }
}
