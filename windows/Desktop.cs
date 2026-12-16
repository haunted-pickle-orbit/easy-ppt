using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("昊好读")]
[assembly: AssemblyProduct("昊好读")]
[assembly: AssemblyDescription("小学语文课件工具")]
[assembly: AssemblyVersion("0.3.0.0")]
[assembly: AssemblyFileVersion("0.3.0.0")]

// A stable, private origin gives every installed version access to the same local drafts.
internal sealed class Desktop : Form
{
    const string Home = "https://app.haodu.invalid/";
    const string Bridge = @"if (window === top && location.origin === 'https://app.haodu.invalid') {
      Object.defineProperty(window, 'HaoduNative', { value:Object.freeze({
        platform:'windows', version:'0.3.0',
        fullscreen:function(enabled){ window.chrome.webview.postMessage(enabled ? 'full' : 'restore'); }
      })});
      addEventListener('keydown', function(e) {
        if (e.key === 'F11') {e.preventDefault();window.chrome.webview.postMessage('toggle');}
        if (e.key === 'Escape') window.chrome.webview.postMessage('restore');
      }, true);
    }";
    readonly WebView2 view = new WebView2();
    readonly Label loading = new Label();
    readonly string profile;
    readonly Func<string,string> destination;
    bool full, canClose, closing;
    int pending;
    Rectangle priorBounds;
    FormWindowState priorState;

    internal Desktop(string profilePath, Func<string,string> selectFile)
    {
        profile=profilePath;
        destination=selectFile;
        Text="昊好读 · 小学语文";
        Icon=Icon.ExtractAssociatedIcon(Assembly.GetExecutingAssembly().Location);
        BackColor=Color.FromArgb(250,248,240);
        MinimumSize=new Size(720,540);
        StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(1280,840);
        WindowState=FormWindowState.Maximized;
        loading.Text="昊好读正在准备课件工具…";
        loading.ForeColor=Color.FromArgb(23,74,56);
        loading.Font=new Font("Microsoft YaHei UI",14);
        loading.TextAlign=ContentAlignment.MiddleCenter;
        loading.Dock=DockStyle.Fill;
        view.Dock=DockStyle.Fill;
        view.DefaultBackgroundColor=BackColor;
        Controls.Add(view); Controls.Add(loading); loading.BringToFront();
        Shown+=async delegate { await Initialize(); };
        FormClosing+=CheckClose;
    }

    static bool RuntimeAvailable()
    {
        try { return !String.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString()); }
        catch (WebView2RuntimeNotFoundException) { return false; }
    }

    async Task<bool> PrepareRuntime()
    {
        if (RuntimeAvailable()) return true;
        if (MessageBox.Show(this,"此电脑缺少微软 WebView2 运行环境。现在联网安装吗？\n\n完成后即可离线备课。",
            "昊好读 · 首次使用",MessageBoxButtons.YesNo,MessageBoxIcon.Information)!=DialogResult.Yes) return false;
        loading.Text="正在安装微软 WebView2，请保持网络连接…";
        string bootstrap=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"MicrosoftEdgeWebview2Setup.exe");
        string known;
        using (var r=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("runtime.sha256")))
            known=r.ReadToEnd().Trim();
        using (var hash=SHA256.Create())
        using (Stream file=File.OpenRead(bootstrap))
            if (BitConverter.ToString(hash.ComputeHash(file)).Replace("-","")!=known)
                throw new IOException("运行环境安装助手与原包不符，请重新下载昊好读。");
        using (var process=Process.Start(new ProcessStartInfo(bootstrap,"/silent /install"){UseShellExecute=false}))
            await Task.Run(delegate { process.WaitForExit(); });
        if (!RuntimeAvailable()) throw new IOException("暂未安装成功。请确认网络畅通，或请老师协助安装微软 WebView2 运行环境。");
        return true;
    }

    async Task Initialize()
    {
        try {
            string arch=Environment.Is64BitProcess?"x64":"x86";
            if (Environment.Is64BitProcess && Environment.GetEnvironmentVariable("PROCESSOR_ARCHITECTURE")=="ARM64")
                arch="arm64";
            CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,arch));
            if (!await PrepareRuntime()) { canClose=true; Close(); return; }
            var env=await CoreWebView2Environment.CreateAsync(null,profile);
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            view.AllowExternalDrop=true;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsPasswordAutosaveEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.IsSwipeNavigationEnabled=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            try {
                core.AddWebResourceRequestedFilter(Home+"*",CoreWebView2WebResourceContext.All,
                    CoreWebView2WebResourceRequestSourceKinds.All);
            } catch (NotImplementedException) {
                // Older school PCs may still be running a pre-2024 WebView2.
#pragma warning disable 618
                core.AddWebResourceRequestedFilter(Home+"*",CoreWebView2WebResourceContext.All);
#pragma warning restore 618
            }
            core.WebResourceRequested+=delegate(object sender,CoreWebView2WebResourceRequestedEventArgs e) {
                if (e.Request.Uri==Home)
                    e.Response=env.CreateWebResourceResponse(Assembly.GetExecutingAssembly().GetManifestResourceStream("app.html"),
                        200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer");
                else e.Response=env.CreateWebResourceResponse(null,404,"Not Found","");
            };
            core.NavigationStarting+=delegate(object sender,CoreWebView2NavigationStartingEventArgs e) {
                if (e.Uri==Home || e.Uri.StartsWith("blob:"+Home,StringComparison.Ordinal)) return;
                e.Cancel=true;
                if (e.IsUserInitiated) OpenExternal(e.Uri);
            };
            core.NewWindowRequested+=delegate(object sender,CoreWebView2NewWindowRequestedEventArgs e) {
                e.Handled=true;
                if (e.IsUserInitiated) OpenExternal(e.Uri);
            };
            core.WebMessageReceived+=delegate(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
                if (e.Source!=Home) return;
                string command=e.WebMessageAsJson;
                if (command=="\"toggle\"" || command=="\"full\"" || command=="\"restore\"")
                    SetFull(command=="\"toggle\""? !full : command=="\"full\"");
            };
            core.ContainsFullScreenElementChanged+=delegate {SetFull(core.ContainsFullScreenElement);};
            core.DocumentTitleChanged+=delegate { if (!String.IsNullOrEmpty(core.DocumentTitle)) Text=core.DocumentTitle; };
            core.DownloadStarting+=OnDownload;
            core.NavigationCompleted+=delegate(object sender,CoreWebView2NavigationCompletedEventArgs e) {
                if (e.IsSuccess) { loading.Visible=false; view.Focus(); }
                else if (loading.Visible) loading.Text="无法载入课件工具，请重新解压或安装昊好读。";
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(Bridge);
            core.Navigate(Home);
        } catch (Exception ex) {
            if (IsDisposed) return;
            loading.Text="暂时无法打开昊好读。请确认完整解压，或重新运行安装包。\n\n"+ex.Message;
            loading.BringToFront();
        }
    }

    void OpenExternal(string href)
    {
        Uri address;
        if (!Uri.TryCreate(href,UriKind.Absolute,out address) || address.Scheme!=Uri.UriSchemeHttps) return;
        BeginInvoke(new Action(delegate {
            try {Process.Start(new ProcessStartInfo(address.AbsoluteUri){UseShellExecute=true});}
            catch {MessageBox.Show(this,"无法打开外部链接，请检查默认浏览器。","昊好读");}
        }));
    }

    void SetFull(bool enable)
    {
        if (enable==full) return;
        full=enable;
        if (enable) {
            priorState=WindowState;
            priorBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
            var screen=Screen.FromControl(this);
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=screen.Bounds;
        } else {
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=priorBounds;
            WindowState=priorState;
        }
        view.Focus();
    }

    static string ChooseDestination(string name)
    {
        string ext=Path.GetExtension(name);
        using (var dialog=new SaveFileDialog()) {
            dialog.Title="保存到电脑";
            dialog.FileName=name;
            dialog.Filter="课件文件 (*"+ext+")|*"+ext;
            dialog.DefaultExt=ext.TrimStart('.');
            dialog.OverwritePrompt=true;
            dialog.RestoreDirectory=true;
            return dialog.ShowDialog(Form.ActiveForm)==DialogResult.OK?dialog.FileName:null;
        }
    }

    void OnDownload(object sender,CoreWebView2DownloadStartingEventArgs e)
    {
        var operation=e.DownloadOperation;
        string file=Path.GetFileName(e.ResultFilePath);
        string ext=Path.GetExtension(file).ToLowerInvariant();
        if (!operation.Uri.StartsWith("blob:"+Home,StringComparison.Ordinal) ||
            Array.IndexOf(new [] {".pptx",".haodu",".zip",".json",".png",".jpg",".pdf"},ext)<0) {
            e.Cancel=true;
            return;
        }
        var token=e.GetDeferral();
        pending++;
        BeginInvoke(new Action(delegate {
            try {
                e.Handled=true;
                string path=destination(file);
                if (String.IsNullOrEmpty(path)) { e.Cancel=true; pending--; Notify("已取消保存。",true); return; }
                e.ResultFilePath=path;
                EventHandler<object> watch=null;
                watch=delegate {
                    if (operation.State==CoreWebView2DownloadState.InProgress) return;
                    operation.StateChanged-=watch;
                    pending--;
                    bool fail=operation.State!=CoreWebView2DownloadState.Completed;
                    Notify(fail?"保存未完成，请检查磁盘空间和文件权限。":"已保存到 "+path, fail);
                };
                operation.StateChanged+=watch;
            } catch (Exception ex) { e.Cancel=true; pending--; Notify(ex.Message,true); }
            finally {token.Complete();}
        }));
    }

    void Notify(string message,bool unsaved)
    {
        if (IsDisposed || view.CoreWebView2==null) return;
        var serializer=new System.Web.Script.Serialization.JavaScriptSerializer();
        string script=(unsaved?"if(typeof S==='object') S.dirty=true;":"")+
            "if(typeof notify==='function')notify("+serializer.Serialize(message)+");";
        view.CoreWebView2.ExecuteScriptAsync(script);
    }

    async void CheckClose(object sender,FormClosingEventArgs e)
    {
        if (canClose || view.CoreWebView2==null || loading.Visible) return;
        e.Cancel=true;
        if (closing) return;
        if (pending>0) {Notify("正在写入文件，请稍后再关闭。",false); return;}
        closing=true;
        bool ask=true;
        try {
            ask=await view.CoreWebView2.ExecuteScriptAsync("typeof S==='object' && !!S.dirty")== "true";
        } catch { }
        closing=false;
        if (ask && MessageBox.Show(this,"当前修改还没有手动保存。确定关闭吗？",
            "昊好读",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes) return;
        canClose=true;
        BeginInvoke(new Action(Close));
    }

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Haodu","Profile");
        Application.Run(new Desktop(profile,ChooseDestination));
    }
}
