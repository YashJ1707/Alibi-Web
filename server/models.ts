// Which of the local models this run of the server uses. Voices and listening are switched off
// separately.
import { ListenHelper } from '../voice/listen.ts';
import { VoiceService } from '../voice/service.ts';

const INSTALLED = { voice: () => VoiceService.installed(), listener: () => ListenHelper.installed() };

export function localModels(env: Record<string, string | undefined>, installed = INSTALLED) {
  return {
    voice: env.ALIBI_VOICE === '0' ? new VoiceService() : installed.voice(),
    listener: env.ALIBI_LISTEN === '0' ? undefined : installed.listener(),
  };
}
