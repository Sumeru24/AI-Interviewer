/**
 * Voice / LiveKit API endpoints.
 */

import { apiClient } from './client';

export interface VoiceTokenRequest {
  room_name: string;
  participant_name: string;
  participant_identity?: string;
  can_publish?: boolean;
  can_subscribe?: boolean;
}

export interface VoiceTokenResponse {
  token: string;
  room_name: string;
  url: string;
}

export interface TranscriptionResponse {
  text: string;
  language: string | null;
}

export interface TTSResponse {
  audio_base64: string;
  text: string;
  voice: string;
  model: string;
}

export const voiceApi = {
  getToken: async (data: VoiceTokenRequest): Promise<VoiceTokenResponse> => {
    return apiClient.post<VoiceTokenResponse>('/api/v1/voice/token', data);
  },

  transcribe: async (
    interviewId: number,
    file: File
  ): Promise<TranscriptionResponse> => {
    return apiClient.uploadFile<TranscriptionResponse>(
      `/api/v1/voice/transcribe?interview_id=${interviewId}`,
      file
    );
  },

  textToSpeech: async (data: {
    text: string;
    voice?: string;
    model?: string;
  }): Promise<TTSResponse> => {
    return apiClient.post<TTSResponse>('/api/v1/voice/tts', data);
  },
};
