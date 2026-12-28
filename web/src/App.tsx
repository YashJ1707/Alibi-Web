import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createActions } from './actions.ts';
import { createApi } from './api.ts';
import { focusHome } from './components/focus.ts';
import { Game } from './components/Game.tsx';
import type { Audio } from './components/Game.tsx';
import { Mic } from './components/Mic.tsx';
import { load, safeStore } from './game.ts';
import type { Deps } from './game.ts';
import { createSound } from './sound.ts';
import { initialState, reducer } from './state.ts';
import { voiceChoice, voiceDriver, webPlayer } from './voice.ts';

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const api = useMemo(() => createApi(), []);
  const deps = useMemo<Deps>(() => ({
    api, store: safeStore(() => localStorage), tab: safeStore(() => sessionStorage), dispatch,
  }), [api]);
  const sound = useMemo(() => createSound(), []);
  const [muted, setMuted] = useState(sound.muted);
  const latest = useRef(state);
  latest.current = state;
  const started = useRef(false);
  const choice = useMemo(() => voiceChoice(), []);
  const [voiceOn, setVoiceOn] = useState(choice.on);
  const player = useMemo(() => webPlayer(), []);
  const voice = useMemo(() => voiceDriver({
    player,
    gameId: () => latest.current.view?.gameId ?? null,
    enabled: () => latest.current.voiceReady && choice.on() && !sound.muted() && document.visibilityState !== 'hidden',
  }), [player, choice, sound]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load(deps);
  }, [deps]);

  // Whatever just changed, the keyboard is not left on nothing.
  useEffect(focusHome);

  useEffect(() => {
    const unlock = () => { sound.unlock(); player.unlock(); };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }, [sound, player]);
  // Nobody is left talking to a page out of sight.
  useEffect(() => {
    const hidden = () => {
      sound.hidden(document.visibilityState === 'hidden');
      if (document.visibilityState === 'hidden') voice.hush();
    };
    window.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', voice.hush);
    return () => {
      window.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', voice.hush);
    };
  }, [voice, sound]);
  useEffect(() => {
    if (state.closeup?.found.length) sound.paper();
  }, [sound, state.closeup?.found]);

  const actions = useMemo(() => createActions(deps, () => latest.current), [deps]);

  const audio = useMemo<Audio>(() => ({
    muted,
    onMute: () => {
      sound.setMuted(!muted);
      setMuted(!muted);
      if (!muted) voice.hush();
    },
    voice,
    voiceOn,
    onVoice: () => {
      choice.set(!voiceOn);
      setVoiceOn(!voiceOn);
      if (voiceOn) voice.hush();
    },
    onMouth: sound.blip,
    onWalk: sound.footsteps,
    onStamp: (kind) => (kind === 'confession' ? sound.chord() : sound.sting()),
    onToll: sound.toll,
    onCue: (cue) => sound[cue](),
    onAmbience: sound.ambience,
    onCut: sound.cut,
  }), [muted, sound, voice, voiceOn, choice]);

  const mic = (suspectId: string) => (
    <Mic key={suspectId} disabled={state.pending !== null || state.accusing || state.view?.questionsLeft === 0}
      onText={(text) => dispatch({ type: 'dictate', suspectId, text })} onPress={voice.hush}
      localReady={state.listenReady} transcribe={api.transcribe} />
  );

  return <Game state={state} actions={actions} extra={mic} audio={audio} />;
}
