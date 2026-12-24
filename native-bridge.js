import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Printer } from '@bcyesil/capacitor-plugin-printer';

function toBase64(value) {
  const bytes = new TextEncoder().encode(String(value ?? ''));
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function safeFilename(filename, fallback) {
  return String(filename || fallback).replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120) || fallback;
}

async function shareTextFile(filename, content, mimeType) {
  const name = safeFilename(filename, 'export.txt');
  const base64Data = toBase64(content);

  // 1. Prioritaskan simpan langsung ke Documents/FiqxNotes/ agar setara dengan unduhan browser.
  try {
    if (typeof Filesystem.checkPermissions === 'function') {
      const perm = await Filesystem.checkPermissions();
      if (perm && perm.publicStorage !== 'granted' && typeof Filesystem.requestPermissions === 'function') {
        await Filesystem.requestPermissions();
      }
    }
    const saved = await Filesystem.writeFile({
      path: `FiqxNotes/${name}`,
      data: base64Data,
      encoding: Encoding.BASE64,
      directory: Directory.Documents,
      recursive: true
    });
    return { saved: true, path: `Documents/FiqxNotes/${name}`, uri: saved.uri };
  } catch (docErr) {
    console.warn('Simpan ke Documents gagal, beralih ke Sharesheet:', docErr);
  }

  // 2. Fallback: simpan ke Cache lalu buka Android Sharesheet.
  const result = await Filesystem.writeFile({
    path: name,
    data: base64Data,
    encoding: Encoding.BASE64,
    directory: Directory.Cache,
    recursive: true
  });

  try {
    await Share.share({
      title: name,
      text: 'File diekspor dari FiqxNotes. Pilih aplikasi atau lokasi untuk menyimpan file.',
      url: result.uri,
      dialogTitle: 'Simpan atau bagikan file'
    });
    return { saved: false, shared: true, uri: result.uri };
  } catch (shareErr) {
    if (/cancel/i.test(String(shareErr && shareErr.message))) {
      return { saved: false, canceled: true };
    }
    throw shareErr;
  }
}

async function printHtmlDocument(filename, html) {
  const name = safeFilename(filename, 'Dokumen_FiqxNotes').replace(/\.pdf$/i, '');
  await Printer.print({ name, content: html });
  return true;
}

// Expose only the two native actions needed by the HTML application.
window.NativeExportBridge = { shareTextFile, printHtmlDocument };
