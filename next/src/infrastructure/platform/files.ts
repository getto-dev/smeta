import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface SavedFile {
  fileName: string;
  uri?: string;
  location: 'download' | 'documents' | 'cache';
}

const base64FromBytes = (bytes: Uint8Array): string => {
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
};

const base64FromText = (text: string): string => base64FromBytes(new TextEncoder().encode(text));

function downloadInBrowser(textOrBytes: BlobPart, fileName: string, mimeType: string): SavedFile {
  const blob = new Blob([textOrBytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { fileName, location: 'download' };
}

async function writeNative(fileName: string, base64: string): Promise<SavedFile> {
  try {
    const result = await Filesystem.writeFile({
      path: `SmetaPro/${fileName}`,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
    });
    return { fileName, uri: result.uri, location: 'documents' };
  } catch (error) {
    console.warn('Documents write failed, falling back to cache', error);
    const result = await Filesystem.writeFile({
      path: fileName,
      data: base64,
      directory: Directory.Cache,
      recursive: true,
    });
    return { fileName, uri: result.uri, location: 'cache' };
  }
}

async function shareNative(file: SavedFile): Promise<void> {
  if (!file.uri) return;
  try {
    await Share.share({
      title: file.fileName,
      dialogTitle: 'Сохранить или отправить',
      url: file.uri,
    });
  } catch (error) {
    console.info('Share dialog closed', error);
  }
}

export async function saveBinaryFile(
  bytes: Uint8Array,
  fileName: string,
  mimeType: string,
): Promise<SavedFile> {
  if (!Capacitor.isNativePlatform()) {
    return downloadInBrowser(bytes as unknown as BlobPart, fileName, mimeType);
  }
  const saved = await writeNative(fileName, base64FromBytes(bytes));
  if (Capacitor.getPlatform() !== 'android' || saved.location !== 'documents') {
    await shareNative(saved);
  }
  return saved;
}

export async function saveTextFile(text: string, fileName: string, mimeType: string): Promise<SavedFile> {
  if (!Capacitor.isNativePlatform()) {
    return downloadInBrowser(text, fileName, mimeType);
  }
  const saved = await writeNative(fileName, base64FromText(text));
  if (Capacitor.getPlatform() !== 'android' || saved.location !== 'documents') {
    await shareNative(saved);
  }
  return saved;
}
