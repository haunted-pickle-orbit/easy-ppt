// Injected before the editor scripts, only in the packaged Android asset.
(() => {
  'use strict';
  const host = window.HaoduHost;
  if (!host) return;
  const pending = new Map();
  const chunkSize = 192 * 1024;
  const encode = part => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error('课件读取失败，请重新导出。'));
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    reader.readAsDataURL(part);
  });

  window.haoduFileResult = (id, state) => {
    const task = pending.get(id);
    if (!task) return;
    pending.delete(id);
    if (state === 'ok') task.resolve(true);
    else if (state === 'cancel') task.reject(new DOMException('已取消保存。', 'AbortError'));
    else task.reject(Error(state));
  };
  window.HaoduNative = Object.freeze({
    platform: 'android',
    async save(blob, fileName, share = false) {
      if (!(blob instanceof Blob) || !blob.size) throw Error('没有可以导出的文件。');
      const id = host.start(String(fileName), blob.size, !!share);
      if (!id) throw Error('暂时无法导出，请检查手机剩余空间或等待上一次保存结束。');
      try {
        // Transfer and acknowledge one small chunk at a time, even for a draft with video.
        for (let i = 0; i < blob.size; i += chunkSize) {
          const data = await encode(blob.slice(i, i + chunkSize));
          if (!host.append(id, data)) throw Error('写入失败，请检查手机剩余空间后重试。');
        }
        return await new Promise((resolve, reject) => {
          pending.set(id, {resolve, reject});
          if (!host.finish(id)) reject(Error('文件写入不完整，请重新导出。'));
        });
      } finally {
        pending.delete(id);
        host.abort(id);
      }
    },
    fullscreen(active) { host.fullscreen(!!active); },
    checkUpdate() { host.checkUpdate(); }
  });

  // Unknown extensions such as .haodu must stay selectable in Android's document picker.
  document.addEventListener('DOMContentLoaded', () => {
    for (const picker of document.querySelectorAll('#upload, #loadTemplate')) picker.accept = '*/*';
    const media = document.getElementById('addmedia');
    if (media) media.accept = 'image/*,audio/*,video/*';
  });
  window.haoduBack = () => {
    if (typeof window.Mobile?.back === 'function') return window.Mobile.back();
    const modal = document.querySelector('dialog[open]');
    if (!modal) return false;
    if (modal.dispatchEvent(new Event('cancel', {cancelable:true}))) modal.close();
    return true;
  };
})();
