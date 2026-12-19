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
  const result = await Filesystem.writeFile({
    path: name,
    data: toBase64(content),
    encoding: Encoding.BASE64,
    directory: Directory.Cache,
    recursive: true
  });

  await Share.share({
    title: name,
    text: 'File diekspor dari AI Collector Pro. Pilih aplikasi atau lokasi untuk menyimpan file.',
    url: result.uri,
    dialogTitle: 'Simpan atau bagikan file'
  });
  return true;
}

async function printHtmlDocument(filename, html) {
  const name = safeFilename(filename, 'Dokumen_AI_Collector_Pro').replace(/\\.pdf$/i, '');
  await Printer.print({ name, content: html });
  return true;
}

// Expose only the two native actions needed by the HTML application.
window.NativeExportBridge = { shareTextFile, printHtmlDocument };
