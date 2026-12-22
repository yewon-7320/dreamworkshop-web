/**
 * ElevenLabs Instant Voice Cloning 연동 슬롯 (서버 전용)
 * ------------------------------------------------------------
 * 주문서에서 업로드한 아이의 실제 목소리 녹음(10~30초)을 ElevenLabs 로
 * 클로닝하고, 결정적인 대사 한 줄을 우리 아이 목소리로 합성하는 모듈입니다.
 *
 * - `ELEVENLABS_API_KEY` 가 설정되기 전에는 `isVoiceCloningConfigured()` 가
 *   `false` 를 반환하므로 기존 주문·빌드·배포에는 아무런 영향이 없습니다.
 * - API 키는 서버에서만 읽습니다. 이 파일은 클라이언트 컴포넌트에서 import 하지 마세요.
 *
 * 환경변수
 *   ELEVENLABS_API_KEY       (필수) ElevenLabs API 키
 *   ELEVENLABS_MODEL_ID      (선택) TTS 모델. 기본값 eleven_multilingual_v2 (한국어 지원)
 *   ELEVENLABS_API_BASE_URL  (선택) 기본값 https://api.elevenlabs.io
 *
 * 사용 예시 (키가 설정된 뒤 제작 파이프라인에서)
 *   const { audio, contentType, voiceId } = await createChildVoiceLine({
 *     audio: childVoiceBuffer,
 *     filename: "child-voice.m4a",
 *     mimeType: "audio/mp4",
 *     voiceName: `꿈결공방-${orderNo}`,
 *     text: "엄마 아빠 사랑해요! 내가 해냈어!",
 *   });
 */

export const DEFAULT_ELEVENLABS_BASE_URL = "https://api.elevenlabs.io";
export const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_multilingual_v2";
export const DEFAULT_ELEVENLABS_OUTPUT_FORMAT = "mp3_44100_128";

export interface VoiceCloneConfig {
  apiKey: string;
  baseUrl: string;
  modelId: string;
}

export interface VoiceCloneResult {
  /** ElevenLabs 에 생성된 음성(voice) ID — 대사 합성 시 사용 */
  voiceId: string;
  /** ElevenLabs 측 추가 본인 확인이 필요한지 여부 */
  requiresVerification: boolean;
}

export interface VoiceSettings {
  stability?: number;
  similarityBoost?: number;
  style?: number;
  useSpeakerBoost?: boolean;
}

export interface ClonedSpeechInput {
  /** 주문서에서 업로드된 아이 목소리 녹음 (10~30초 권장) */
  audio: Buffer | Uint8Array;
  /** 파일명 (예: "child-voice.m4a") */
  filename: string;
  /** MIME 타입 (예: "audio/mp4", "audio/mpeg") */
  mimeType: string;
  /** ElevenLabs 에 저장될 음성 이름 (예: "꿈결공방-DG-20261222-AB12") */
  voiceName: string;
  /** 실제로 우리 아이 목소리로 만들 대사 */
  text: string;
  /** 음성 설명(선택) */
  description?: string;
  /** 배경 잡음 제거 여부 (선택, 기본 true) */
  removeBackgroundNoise?: boolean;
  /** TTS 모델 ID (선택) */
  modelId?: string;
  /** 언어 코드 (선택, 예: "ko") */
  languageCode?: string;
  /** 목소리 톤 설정 (선택) */
  voiceSettings?: VoiceSettings;
}

export interface SpeechAudio {
  audio: Buffer;
  contentType: string;
}

export interface ClonedSpeechResult extends SpeechAudio {
  voiceId: string;
}

/** API 키가 없을 때 호출하면 던지는 오류 (제작 파이프라인에서 분기에 사용) */
export class VoiceCloningNotConfiguredError extends Error {
  constructor() {
    super(
      "ElevenLabs 음성 클로닝이 아직 설정되지 않았어요. ELEVENLABS_API_KEY 환경변수를 추가해 주세요."
    );
    this.name = "VoiceCloningNotConfiguredError";
  }
}

/** ElevenLabs API 호출이 실패했을 때 상태 코드를 함께 담는 오류 */
export class VoiceCloningApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "VoiceCloningApiError";
    this.status = status;
  }
}

/** `ELEVENLABS_API_KEY` 가 설정되어 있는지 안전하게 확인합니다. */
export function isVoiceCloningConfigured(): boolean {
  return Boolean(process.env.ELEVENLABS_API_KEY?.trim());
}

/** 현재 설정값(키 포함)을 반환합니다. 키가 없으면 null. (서버 전용) */
export function getVoiceCloneConfig(): VoiceCloneConfig | null {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    baseUrl: (
      process.env.ELEVENLABS_API_BASE_URL?.trim() ||
      DEFAULT_ELEVENLABS_BASE_URL
    ).replace(/\/+$/, ""),
    modelId:
      process.env.ELEVENLABS_MODEL_ID?.trim() || DEFAULT_ELEVENLABS_MODEL_ID,
  };
}

/** 관리자/상태 확인용 요약 정보 (키 원문은 노출하지 않음) */
export function getVoiceCloningStatus(): {
  configured: boolean;
  modelId: string;
  baseUrl: string;
} {
  const config = getVoiceCloneConfig();
  return {
    configured: Boolean(config),
    modelId: config?.modelId ?? DEFAULT_ELEVENLABS_MODEL_ID,
    baseUrl: config?.baseUrl ?? DEFAULT_ELEVENLABS_BASE_URL,
  };
}

function requireConfig(): VoiceCloneConfig {
  const config = getVoiceCloneConfig();
  if (!config) throw new VoiceCloningNotConfiguredError();
  return config;
}

async function readElevenLabsError(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object") {
      const detail = (data as { detail?: unknown }).detail;
      if (typeof detail === "string") return detail;
      if (detail && typeof detail === "object") {
        const message = (detail as { message?: unknown }).message;
        if (typeof message === "string") return message;
        const status = (detail as { status?: unknown }).status;
        if (typeof status === "string") return status;
      }
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
  } catch {
    // JSON 이 아니면 아래 기본 문구 사용
  }
  return `${response.status} ${response.statusText}`.trim();
}

/**
 * 아이 목소리 녹음을 ElevenLabs Instant Voice Cloning(`/v1/voices/add`)으로 클로닝합니다.
 * 키가 없으면 `VoiceCloningNotConfiguredError` 를 던집니다.
 */
export async function cloneChildVoice(input: {
  audio: Buffer | Uint8Array;
  filename: string;
  mimeType: string;
  voiceName: string;
  description?: string;
  removeBackgroundNoise?: boolean;
}): Promise<VoiceCloneResult> {
  const config = requireConfig();

  const form = new FormData();
  const bytes = input.audio instanceof Uint8Array ? input.audio : new Uint8Array(input.audio);
  form.append(
    "files",
    new Blob([new Uint8Array(bytes)], { type: input.mimeType || "application/octet-stream" }),
    input.filename || "child-voice.m4a"
  );
  form.append("name", input.voiceName.slice(0, 100));
  form.append(
    "remove_background_noise",
    input.removeBackgroundNoise === false ? "false" : "true"
  );
  if (input.description) {
    form.append("description", input.description.slice(0, 500));
  }

  const response = await fetch(`${config.baseUrl}/v1/voices/add`, {
    method: "POST",
    headers: { "xi-api-key": config.apiKey },
    body: form,
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await readElevenLabsError(response);
    throw new VoiceCloningApiError(
      `ElevenLabs 음성 클로닝에 실패했어요: ${detail}`,
      response.status
    );
  }

  const data = (await response.json()) as {
    voice_id?: string;
    requires_verification?: boolean;
  };
  if (!data.voice_id) {
    throw new VoiceCloningApiError(
      "ElevenLabs 응답에 voice_id 가 없어요.",
      502
    );
  }

  return {
    voiceId: data.voice_id,
    requiresVerification: data.requires_verification === true,
  };
}

/**
 * 클로닝된 음성(voice_id)으로 대사 한 줄을 합성합니다.
 * (`POST /v1/text-to-speech/{voice_id}`)
 */
export async function generateClonedSpeech(
  voiceId: string,
  input: {
    text: string;
    modelId?: string;
    languageCode?: string;
    voiceSettings?: VoiceSettings;
    outputFormat?: string;
  }
): Promise<SpeechAudio> {
  const config = requireConfig();
  const text = input.text.trim();
  if (!text) {
    throw new VoiceCloningApiError("합성할 대사가 비어 있어요.", 400);
  }

  const outputFormat = input.outputFormat || DEFAULT_ELEVENLABS_OUTPUT_FORMAT;
  const url = new URL(
    `${config.baseUrl}/v1/text-to-speech/${encodeURIComponent(voiceId)}`
  );
  url.searchParams.set("output_format", outputFormat);

  const body: Record<string, unknown> = {
    text,
    model_id: input.modelId || config.modelId,
  };
  if (input.languageCode) body.language_code = input.languageCode;
  if (input.voiceSettings) {
    const settings: Record<string, unknown> = {};
    if (typeof input.voiceSettings.stability === "number") {
      settings.stability = input.voiceSettings.stability;
    }
    if (typeof input.voiceSettings.similarityBoost === "number") {
      settings.similarity_boost = input.voiceSettings.similarityBoost;
    }
    if (typeof input.voiceSettings.style === "number") {
      settings.style = input.voiceSettings.style;
    }
    if (typeof input.voiceSettings.useSpeakerBoost === "boolean") {
      settings.use_speaker_boost = input.voiceSettings.useSpeakerBoost;
    }
    if (Object.keys(settings).length > 0) body.voice_settings = settings;
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": config.apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await readElevenLabsError(response);
    throw new VoiceCloningApiError(
      `ElevenLabs 대사 합성에 실패했어요: ${detail}`,
      response.status
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    audio: Buffer.from(arrayBuffer),
    contentType: response.headers.get("content-type") || "audio/mpeg",
  };
}

/**
 * 한 번에 처리하는 편의 함수:
 * 아이 목소리 녹음 → 즉시 클로닝 → 대사 합성 → 오디오 Buffer 반환.
 */
export async function createChildVoiceLine(
  input: ClonedSpeechInput
): Promise<ClonedSpeechResult> {
  const cloned = await cloneChildVoice({
    audio: input.audio,
    filename: input.filename,
    mimeType: input.mimeType,
    voiceName: input.voiceName,
    description: input.description,
    removeBackgroundNoise: input.removeBackgroundNoise,
  });
  const speech = await generateClonedSpeech(cloned.voiceId, {
    text: input.text,
    modelId: input.modelId,
    languageCode: input.languageCode,
    voiceSettings: input.voiceSettings,
  });
  return { voiceId: cloned.voiceId, ...speech };
}

/**
 * 제작 후 임시로 만든 클로닝 음성을 삭제합니다. (선택 정리용)
 * `DELETE /v1/voices/{voice_id}`
 */
export async function deleteClonedVoice(voiceId: string): Promise<void> {
  const config = requireConfig();
  const response = await fetch(
    `${config.baseUrl}/v1/voices/${encodeURIComponent(voiceId)}`,
    {
      method: "DELETE",
      headers: { "xi-api-key": config.apiKey },
      cache: "no-store",
    }
  );
  if (!response.ok && response.status !== 404) {
    const detail = await readElevenLabsError(response);
    throw new VoiceCloningApiError(
      `ElevenLabs 음성 삭제에 실패했어요: ${detail}`,
      response.status
    );
  }
}
