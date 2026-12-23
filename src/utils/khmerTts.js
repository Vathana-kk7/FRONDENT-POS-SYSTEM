const DATABASE_NAME = "pos-khmer-tts";
const DATABASE_VERSION = 1;
const ASSET_STORE = "voice-assets";
const VOICE_ASSET_KEY = "sengtha-khmer-tts-v3";
const MODEL_SIZE_BYTES = 114696756;
const MODEL_SHA256 = "4a7dbd45b74892c83d95bf742d380725c977db481f0163701b519c568d206a12";
const MODEL_REVISION = "c6fde511a839c4f20cdce96e2a35735d493030d2";
const MODEL_URL = `https://huggingface.co/sengtha/khmer-tts-female-v2/resolve/${MODEL_REVISION}/khmer_tts_v3.onnx`;
const METADATA_URL = `https://huggingface.co/sengtha/khmer-tts-female-v2/raw/${MODEL_REVISION}/tts_meta.json`;

let audioContext;
let sessionPromise;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(ASSET_STORE)) {
        request.result.createObjectStore(ASSET_STORE);
      }
    };
    request.onerror = () => reject(request.error ?? new Error("Could not open voice storage."));
    request.onsuccess = () => resolve(request.result);
  });
}

async function accessAssetStore(mode, operation) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    let result;
    let settled = false;
    const transaction = database.transaction(ASSET_STORE, mode);
    const fail = (error) => {
      if (settled) return;
      settled = true;
      database.close();
      reject(error);
    };

    try {
      const request = operation(transaction.objectStore(ASSET_STORE));
      request.onsuccess = () => {
        result = request.result;
      };
      request.onerror = () => fail(request.error ?? new Error("Voice storage request failed."));
      transaction.oncomplete = () => {
        if (settled) return;
        settled = true;
        database.close();
        resolve(result);
      };
      transaction.onerror = () => fail(transaction.error ?? new Error("Voice storage transaction failed."));
      transaction.onabort = () => fail(transaction.error ?? new Error("Voice storage transaction was aborted."));
    } catch (error) {
      fail(error);
    }
  });
}

async function getVoiceAssets() {
  return accessAssetStore("readonly", (store) => store.get(VOICE_ASSET_KEY));
}

export async function hasOfflineKhmerVoice() {
  const assetKey = await accessAssetStore("readonly", (store) => (
    store.getKey(VOICE_ASSET_KEY)
  ));
  return Boolean(assetKey);
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readModelResponse(response, onProgress) {
  if (!response.ok) {
    throw new Error(`Khmer voice download failed with HTTP ${response.status}.`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    const model = await response.arrayBuffer();
    onProgress?.(model.byteLength, MODEL_SIZE_BYTES);
    return model;
  }

  const chunks = [];
  let loaded = 0;
  let lastReportedPercent = -1;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    const percent = Math.floor((loaded / MODEL_SIZE_BYTES) * 100);
    if (percent !== lastReportedPercent) {
      lastReportedPercent = percent;
      onProgress?.(loaded, MODEL_SIZE_BYTES);
    }
  }

  if (loaded !== MODEL_SIZE_BYTES) {
    throw new Error(`Khmer voice download was incomplete (${loaded} of ${MODEL_SIZE_BYTES} bytes).`);
  }

  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

async function fetchModel(onProgress) {
  if (!window.crypto?.subtle) {
    throw new Error("A secure browser connection is required to verify the Khmer voice download.");
  }

  const response = await fetch(MODEL_URL);
  const model = await readModelResponse(response, onProgress);
  const digest = await window.crypto.subtle.digest("SHA-256", model);
  if (toHex(new Uint8Array(digest)) !== MODEL_SHA256) {
    throw new Error("Khmer voice integrity check failed; the downloaded model was not saved.");
  }

  return model;
}

async function fetchMetadata() {
  const response = await fetch(METADATA_URL);
  if (!response.ok) {
    throw new Error(`Khmer voice metadata download failed with HTTP ${response.status}.`);
  }

  const metadata = await response.json();
  if (
    !Array.isArray(metadata.vocab)
    || !metadata.vocab.every((token) => typeof token === "string")
    || !metadata.vocab.includes(metadata.blank)
    || metadata.add_blank !== true
    || !Number.isInteger(metadata.sample_rate)
  ) {
    throw new Error("Khmer voice metadata is invalid.");
  }

  return metadata;
}

export async function downloadOfflineKhmerVoice(onProgress) {
  const [model, metadata] = await Promise.all([
    fetchModel(onProgress),
    fetchMetadata(),
  ]);
  await accessAssetStore("readwrite", (store) => (
    store.put({ model, metadata }, VOICE_ASSET_KEY)
  ));
  sessionPromise = undefined;
}

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextConstructor) return null;
  if (!audioContext || audioContext.state === "closed") {
    audioContext = new AudioContextConstructor();
  }
  return audioContext;
}

export function prepareKhmerAudioPlayback() {
  try {
    const context = getAudioContext();
    if (!context) {
      console.warn("Sale announcement audio is unavailable in this browser.");
      return false;
    }
    if (context.state === "suspended") {
      void context.resume().catch((error) => {
        console.error("Could not unlock sale announcement audio:", error);
      });
    }
    return true;
  } catch (error) {
    console.error("Could not prepare sale announcement audio:", error);
    return false;
  }
}

const ORT_CDN_VERSION = "1.21.0";
const ORT_CDN_BASE = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_CDN_VERSION}/dist/`;

async function loadOrtRuntime() {
  if (typeof window === "undefined") {
    throw new Error("ONNX Runtime is only available in the browser.");
  }
  if (!window.ort) {
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-ort-cdn="true"]');
      if (existing) {
        if (window.ort) return resolve();
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Failed to load onnxruntime-web from CDN")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = `${ORT_CDN_BASE}ort.min.js`;
      script.async = true;
      script.dataset.ortCdn = "true";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load onnxruntime-web from CDN"));
      document.head.appendChild(script);
    });
  }
  const ort = window.ort;
  if (!ort) throw new Error("onnxruntime-web global is unavailable after CDN load.");
  if (ort.env?.wasm) ort.env.wasm.wasmPaths = ORT_CDN_BASE;
  return ort;
}

async function createSession(model) {
  const ort = await loadOrtRuntime();
  ort.env.wasm.numThreads = 1;
  return ort.InferenceSession.create(model, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });
}

async function getSession(model) {
  if (!sessionPromise) {
    sessionPromise = createSession(model).catch((error) => {
      sessionPromise = undefined;
      throw error;
    });
  }
  return sessionPromise;
}

export async function speakKhmerText(text) {
  const assets = await getVoiceAssets();
  if (!assets) return "missing-model";

  const context = getAudioContext();
  if (!context) return "audio-unavailable";
  if (context.state === "suspended") await context.resume();

  const idsByCharacter = new Map(assets.metadata.vocab.map((character, index) => [character, index]));
  const blankId = idsByCharacter.get(assets.metadata.blank);
  const characters = Array.from(text);
  const unknownCharacters = characters.filter((character) => !idsByCharacter.has(character));
  if (unknownCharacters.length) {
    throw new Error(`Khmer voice does not support these characters: ${[...new Set(unknownCharacters)].join("")}`);
  }

  const ids = [blankId];
  for (const character of characters) {
    ids.push(idsByCharacter.get(character), blankId);
  }

  const session = await getSession(assets.model);
  const ort = await loadOrtRuntime();
  const output = await session.run({
    x: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
    x_lengths: new ort.Tensor("int64", BigInt64Array.of(BigInt(ids.length)), [1]),
  });
  if (context.state === "suspended") await context.resume();
  if (context.state !== "running") return "audio-unavailable";

  const waveform = output.y?.data;
  if (!(waveform instanceof Float32Array) || waveform.length === 0) {
    throw new Error("Khmer voice returned invalid audio data.");
  }

  const audioBuffer = context.createBuffer(1, waveform.length, assets.metadata.sample_rate);
  audioBuffer.copyToChannel(waveform, 0);
  const source = context.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(context.destination);
  source.start();
  return "spoken";
}
