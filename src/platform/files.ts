import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Lets the student send a text file to another app, or save it. */
export async function shareTextFile(name: string, text: string): Promise<void> {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(text);
  await Sharing.shareAsync(file.uri, {
    dialogTitle: 'Save your backup',
    mimeType: 'application/json',
    UTI: 'public.json',
  });
}

/** Resolves to the chosen file's text, null if nothing was chosen, or 'too_large'. */
export async function pickTextFile(
  maxBytes: number
): Promise<{ text: string } | 'too_large' | null> {
  // Any type, because other apps do not always label JSON files correctly.
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  if (result.canceled) return null;
  const file = new File(result.assets[0].uri);
  try {
    return file.size > maxBytes ? 'too_large' : { text: await file.text() };
  } finally {
    // This is a copy; the student's own file is untouched.
    if (file.exists) file.delete();
  }
}
