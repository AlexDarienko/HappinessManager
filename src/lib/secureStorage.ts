import * as SecureStore from 'expo-secure-store';

const DATABASE_KEY_STORAGE_KEY = 'happiness_manager_db_key_v1';

export async function getOrCreateEncryptionKey(): Promise<string> {
  try {
    const existingKey = await SecureStore.getItemAsync(DATABASE_KEY_STORAGE_KEY);

    if (existingKey && existingKey.length >= 32) {
      return existingKey;
    }

    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);

    const generatedKey = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');

    await SecureStore.setItemAsync(DATABASE_KEY_STORAGE_KEY, generatedKey);

    return generatedKey;
  } catch (error) {
    console.error('Failed to initialize database encryption key', error);
    throw new Error('SecureStore not available for database encryption');
  }
}

export async function hasEncryptionKey(): Promise<boolean> {
  const key = await SecureStore.getItemAsync(DATABASE_KEY_STORAGE_KEY);
  return Boolean(key && key.length >= 32);
}
