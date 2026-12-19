import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Printer } from '@bcyesil/capacitor-plugin-printer';

function toBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function shareTextFile(filename, content, mimeType) {
  const safeName = String(filename || 'export.txt').replace(/[\\/:*?"<>|]+/g, '_');
  const result = await Filesystem.writeFile({
    path: safeName,
    data: toBase64(content),
    directory: Directory.Cache,
    recursive: true
  });

  await Share.share({
    title: safeName,
    text: 'File diekspor dari AI Collector Pro',
    url: result.uri,
    dialogTitle: 'Simpan atau bagikan file'
  });
}

export async function printHtmlDocument(filename, html) {
  await Printer.print({
    name: String(filename || 'Dokumen AI Collector Pro').replace(/\.pdf$/i, ''),
    content: html
  });
}
