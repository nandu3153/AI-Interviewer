// Audio utility helpers — encoding, decoding, chunking.

import { AUDIO_CONSTRAINTS } from '../constants/events.js';

/**
 * Convert a Blob to a base64 string.
 * @param {Blob} blob
 * @returns {Promise<string>} base64 data URL (without prefix)
 */
export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('FileReader result is not a string'));
        return;
      }
      // Strip the "data:*/*;base64," prefix
      const base64 = result.split(',')[1] ?? '';
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Convert a base64 string to a Blob.
 * @param {string} base64
 * @param {string} [mimeType]
 * @returns {Blob}
 */
export function base64ToBlob(base64, mimeType = 'audio/webm') {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Split a Blob into chunks of at most `maxBytes`.
 * @param {Blob} blob
 * @param {number} [maxBytes]
 * @returns {Blob[]}
 */
export function splitIntoChunks(blob, maxBytes = AUDIO_CONSTRAINTS.MAX_CHUNK_BYTES) {
  const chunks = [];
  let offset = 0;
  while (offset < blob.size) {
    chunks.push(blob.slice(offset, offset + maxBytes));
    offset += maxBytes;
  }
  return chunks;
}

/**
 * Create a URL for a Blob and revoke it after `revokeAfterMs`.
 * Prevents memory leaks from long-lived object URLs.
 * @param {Blob} blob
 * @param {number} [revokeAfterMs]
 * @returns {string}
 */
export function createRevokedBlobUrl(blob, revokeAfterMs = 60_000) {
  const url = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(url), revokeAfterMs);
  return url;
}

/**
 * Get the best supported MIME type for the current browser.
 * Falls back to 'audio/webm' if preferred type not supported.
 * @returns {string}
 */
export function getSupportedMimeType() {
  const preferredTypes = [
    AUDIO_CONSTRAINTS.MIME_TYPE,
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const type of preferredTypes) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return 'audio/webm';
}
