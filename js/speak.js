/* Speech for every Jesus reply.
 *
 * speak(text) is the single entry point. Today it uses speechSynthesis
 * (calm, deep male English voice when the browser has one; rate 0.9,
 * slightly lower pitch). Swap the body of speak() — or replace
 * AskJesus.tts.speakUtterance — to use a lifelike TTS service later.
 *
 * The Sources line is never spoken. Callers should pass already-stripped
 * text; speak() also strips a trailing Sources line as a safeguard.
 *
 * Mobile browsers block autoplay until a user gesture. Call unlockSpeech()
 * from Begin, Send, and Mic (the first tap).
 */
(function (global) {
  const AJ = (global.AskJesus = global.AskJesus || {});
  const STORAGE_KEY = "bible-with-the-lord.voice-on";

  const tts = {
    unlocked: false,
    enabled: readEnabled(),
    current: null, /* { id, utterance, text, status: 'playing'|'paused'|'ended' } */
    voices: [],
    chosen: null,
  };

  function readEnabled() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === null || v === undefined) return true; /* default on */
      return v === "1" || v === "true";
    } catch (e) {
      return true;
    }
  }

  function isVoiceEnabled() {
    return tts.enabled !== false;
  }

  function setVoiceEnabled(on) {
    tts.enabled = !!on;
    try {
      localStorage.setItem(STORAGE_KEY, tts.enabled ? "1" : "0");
    } catch (e) {
      /* ignore quota / private mode */
    }
    if (!tts.enabled) stopSpeech();
    if (typeof AJ.onVoiceEnabledChange === "function") AJ.onVoiceEnabledChange(tts.enabled);
    return tts.enabled;
  }

  function synth() {
    return global.speechSynthesis || null;
  }

  function loadVoices() {
    const s = synth();
    if (!s) return [];
    tts.voices = s.getVoices() || [];
    tts.chosen = pickVoice(tts.voices);
    return tts.voices;
  }

  function pickVoice(voices) {
    if (!voices || !voices.length) return null;
    const en = voices.filter(function (v) {
      return /^en([-_]|$)/i.test(v.lang || "") || /english/i.test(v.name || "");
    });
    const pool = en.length ? en : voices;
    const notFemale = function (v) {
      return !/female|zira|samantha|susan|karen|moira|tessa|fiona|victoria|hazel|siri|aria|jenny|sara|linda|heather|catherine|martha|allison|emily|ava|evo|woman/i.test(
        v.name || ""
      );
    };
    const preferred = [
      /google uk english male/i,
      /microsoft (andrew|guy|ryan|james|christopher|eric|maurice|thomas|david|mark|george|arthur)/i,
      /\bdavid\b/i,
      /\bdaniel\b/i,
      /\balex\b/i,
      /\bfred\b/i,
      /\bdaniel \(english/i,
      /english \(united kingdom\).*male|en-gb.*male/i,
      /male/i,
    ];
    for (let i = 0; i < preferred.length; i++) {
      const hit = pool.find(function (v) {
        return preferred[i].test(v.name || "") && notFemale(v);
      });
      if (hit) return hit;
    }
    return pool.find(notFemale) || pool[0] || voices[0];
  }

  /**
   * Unlock speech during a user gesture so later autoplay is allowed
   * on iOS / Android Chrome.
   */
  function unlockSpeech() {
    const s = synth();
    if (!s) return;
    try {
      s.resume && s.resume();
    } catch (e) {}
    if (tts.unlocked) return;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.rate = 1;
      u.pitch = 1;
      u.onend = function () {
        tts.unlocked = true;
      };
      u.onerror = function () {
        tts.unlocked = true;
      };
      s.speak(u);
      tts.unlocked = true;
    } catch (e) {
      tts.unlocked = true;
    }
  }

  function stopSpeech() {
    const s = synth();
    if (s) {
      try {
        s.cancel();
      } catch (e) {}
    }
    if (tts.current && tts.current.status !== "ended") {
      tts.current.status = "ended";
      if (tts.current.hooks && typeof tts.current.hooks.onend === "function") {
        try {
          tts.current.hooks.onend();
        } catch (e) {}
      }
    }
    tts.current = null;
  }

  /**
   * Backend hook: speak a prepared utterance. Replace this if you swap in
   * a lifelike TTS service that still accepts text and returns playback
   * events (start, end, pause, resume, error).
   */
  function speakUtterance(utterance) {
    const s = synth();
    if (!s) {
      if (utterance.onerror) utterance.onerror({ error: "not-supported" });
      return;
    }
    try {
      s.resume && s.resume();
    } catch (e) {}
    s.speak(utterance);
  }

  tts.speakUtterance = speakUtterance;

  /**
   * Speak text aloud.
   * @param {string} text  Reply body; a trailing Sources line is stripped.
   * @param {{id?: string, onstart?: Function, onend?: Function, onpause?: Function, onresume?: Function, onerror?: Function}} [hooks]
   * @returns {{ id: string, pause: Function, resume: Function, stop: Function, replay: Function, getStatus: Function }}
   */
  function speak(text, hooks) {
    hooks = hooks || {};
    const spoken = (AJ.stripSources || function (t) { return t; })(text || "");
    const id = hooks.id || "utterance-" + Date.now();

    stopSpeech();

    const s = synth();
    if (!s || !spoken) {
      const dummy = {
        id: id,
        status: "ended",
        pause: function () {},
        resume: function () {},
        stop: function () {},
        replay: function () {
          return speak(spoken, hooks);
        },
        getStatus: function () {
          return "ended";
        },
      };
      if (hooks.onend) hooks.onend();
      return dummy;
    }

    if (!tts.voices.length || !tts.chosen) loadVoices();

    const u = new SpeechSynthesisUtterance(spoken);
    u.rate = 0.9;
    u.pitch = 0.85;
    u.volume = 1;
    u.lang = (tts.chosen && tts.chosen.lang) || "en-US";
    if (tts.chosen) u.voice = tts.chosen;

    const rec = {
      id: id,
      utterance: u,
      text: spoken,
      status: "playing",
      hooks: hooks,
    };
    tts.current = rec;

    u.onstart = function () {
      rec.status = "playing";
      if (hooks.onstart) hooks.onstart();
    };
    u.onend = function () {
      if (tts.current === rec) tts.current = null;
      rec.status = "ended";
      if (hooks.onend) hooks.onend();
    };
    u.onerror = function (ev) {
      if (tts.current === rec) tts.current = null;
      rec.status = "ended";
      if (hooks.onerror) hooks.onerror(ev);
      if (hooks.onend) hooks.onend();
    };
    u.onpause = function () {
      rec.status = "paused";
      if (hooks.onpause) hooks.onpause();
    };
    u.onresume = function () {
      rec.status = "playing";
      if (hooks.onresume) hooks.onresume();
    };

    tts.speakUtterance(u);

    return {
      id: id,
      pause: function () {
        if (rec.status !== "playing") return;
        try {
          synth() && synth().pause();
        } catch (e) {}
        rec.status = "paused";
        if (hooks.onpause) hooks.onpause();
      },
      resume: function () {
        if (rec.status !== "paused") return;
        try {
          synth() && synth().resume();
        } catch (e) {}
        rec.status = "playing";
        if (hooks.onresume) hooks.onresume();
      },
      stop: function () {
        if (tts.current === rec) stopSpeech();
      },
      replay: function () {
        return speak(spoken, hooks);
      },
      getStatus: function () {
        return rec.status;
      },
    };
  }

  /* Voices often arrive asynchronously. */
  if (global.speechSynthesis) {
    loadVoices();
    global.speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }

  AJ.unlockSpeech = unlockSpeech;
  AJ.speak = speak;
  AJ.stopSpeech = stopSpeech;
  AJ.isVoiceEnabled = isVoiceEnabled;
  AJ.setVoiceEnabled = setVoiceEnabled;
  AJ.loadVoices = loadVoices;
  AJ.tts = tts;
})(window);
