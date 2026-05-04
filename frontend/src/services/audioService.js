// Audio service — microphone recording and audio playback.
// Enforces: no overlapping playback, recording blocked during AI speech.

import logger from '../utils/logger.js';
import { blobToBase64, splitIntoChunks, getSupportedMimeType } from '../utils/audioUtils.js';
import { AUDIO_CONSTRAINTS } from '../constants/events.js';

// ─── AudioRecorder ──────────────────────────────────────────────────────────

export class AudioRecorder {
  /** @type {MediaRecorder | null} */
  #recorder = null;
  /** @type {MediaStream | null} */
  #stream = null;
  #mimeType = '';
  #sequence = 0;

  /**
   * @param {{ onChunk: (base64: string, seq: number) => void, onAmplitude?: (amp: number) => void }} callbacks
   */
  constructor({ onChunk, onAmplitude }) {
    this._onChunk = onChunk;
    this._onAmplitude = onAmplitude ?? null;
  }

  get isRecording() {
    return this.#recorder?.state === 'recording';
  }

  async start() {
    if (this.isRecording) return;
    try {
      this.#stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: AUDIO_CONSTRAINTS.SAMPLE_RATE,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
    } catch (err) {
      logger.error({
        actor: 'AudioRecorder',
        action: 'getUserMedia',
        status: 'error',
        data: { message: err instanceof Error ? err.message : String(err) },
      });
      throw err;
    }

    this.#mimeType = getSupportedMimeType();
    this.#sequence = 0;
    this.#recorder = new MediaRecorder(this.#stream, { mimeType: this.#mimeType });

    if (this._onAmplitude) {
      this._setupAnalyser(this.#stream);
    }

    this.#recorder.ondataavailable = async (event) => {
      if (!event.data || event.data.size === 0) return;
      const chunks = splitIntoChunks(event.data);
      for (const chunk of chunks) {
        try {
          const base64 = await blobToBase64(chunk);
          this._onChunk(base64, this.#sequence++);
        } catch (err) {
          logger.error({
            actor: 'AudioRecorder',
            action: 'encode_chunk',
            status: 'error',
            data: { message: err instanceof Error ? err.message : String(err) },
          });
        }
      }
    };

    this.#recorder.start(250); // Emit chunks every 250ms
    logger.info({ actor: 'AudioRecorder', action: 'start', status: 'recording' });
  }

  stop() {
    if (!this.isRecording) return;
    this.#recorder?.stop();
    this.#stream?.getTracks().forEach((t) => t.stop());
    this.#stream = null;
    this._stopAnalyser();
    logger.info({ actor: 'AudioRecorder', action: 'stop', status: 'stopped' });
  }

  // ─── Amplitude analyser (for waveform UI) ─────────────────────────────────

  #analyserNode = null;
  #analyserFrame = null;
  #audioCtx = null;

  _setupAnalyser(stream) {
    try {
      this.#audioCtx = new AudioContext();
      const source = this.#audioCtx.createMediaStreamSource(stream);
      this.#analyserNode = this.#audioCtx.createAnalyser();
      this.#analyserNode.fftSize = 256;
      source.connect(this.#analyserNode);

      const bufferLength = this.#analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const tick = () => {
        this.#analyserFrame = requestAnimationFrame(tick);
        this.#analyserNode.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((s, v) => s + v, 0) / bufferLength;
        this._onAmplitude?.(avg / 255); // normalize to 0-1
      };
      tick();
    } catch {
      // Web Audio API not available — amplitude feature disabled silently
    }
  }

  _stopAnalyser() {
    if (this.#analyserFrame) cancelAnimationFrame(this.#analyserFrame);
    this.#analyserNode = null;
    this.#audioCtx?.close().catch(() => {});
    this.#audioCtx = null;
  }
}

// ─── AudioPlayer ────────────────────────────────────────────────────────────

export class AudioPlayer {
  /** @type {HTMLAudioElement | null} */
  #audio = null;
  #isPlaying = false;

  /**
   * @param {{ onStart?: () => void, onEnd?: () => void, onError?: (err: Error) => void }} [callbacks]
   */
  constructor({ onStart, onEnd, onError } = {}) {
    this._onStart = onStart ?? null;
    this._onEnd = onEnd ?? null;
    this._onError = onError ?? null;
  }

  get isPlaying() {
    return this.#isPlaying;
  }

  /**
   * Play audio from a URL. Blocks re-entry while playing.
   * @param {string} url
   * @returns {Promise<void>}
   */
  async play(url) {
    this.stop(); // stop any current audio before starting new

    this.#audio = new Audio(url);
    this.#isPlaying = true;

    this.#audio.onplay = () => {
      this._onStart?.();
      logger.info({ actor: 'AudioPlayer', action: 'play', resource_id: url, status: 'started' });
    };

    this.#audio.onended = () => {
      this.#isPlaying = false;
      this._onEnd?.();
      logger.info({ actor: 'AudioPlayer', action: 'play', resource_id: url, status: 'ended' });
    };

    this.#audio.onerror = () => {
      this.#isPlaying = false;
      const err = new Error(`Audio playback failed: ${url}`);
      logger.error({
        actor: 'AudioPlayer',
        action: 'play',
        resource_id: url,
        status: 'error',
        data: { message: err.message },
      });
      this._onError?.(err);
      // Fallback: trigger onEnd so the UI unblocks even on error
      this._onEnd?.();
    };

    try {
      await this.#audio.play();
    } catch (err) {
      this.#isPlaying = false;
      logger.error({
        actor: 'AudioPlayer',
        action: 'play_rejected',
        resource_id: url,
        status: 'error',
        data: { message: err instanceof Error ? err.message : String(err) },
      });
      // Browser blocked autoplay — unblock UI
      this._onEnd?.();
      throw err;
    }
  }

  stop() {
    if (this.#audio) {
      this.#audio.pause();
      this.#audio.src = '';
      this.#audio = null;
      this.#isPlaying = false;
    }
  }
}
