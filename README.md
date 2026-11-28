# Bible with the Lord

A mobile-first Catholic prayer and study companion. Type or speak a question about faith and Scripture, and a short reply is given in Jesus’s voice, shown as text, spoken aloud, and cited from official sources so you can check it.

Replies are written in Jesus’s voice from Scripture and Catholic teaching. They are not literally Jesus. Please bring serious matters to a priest.

This is a local prototype. Answers come from a curated set of canned replies, not a live model. `getReply(question, history)` in `js/corpus.js` is the single swap point for a later AI.

## Run it (local only)

```bash
cd /workspace/bible-with-the-lord
python3 -m http.server 8799 --bind 127.0.0.1
```

Open http://127.0.0.1:8799

Tap **Begin**, **Send**, or the microphone first so the browser unlocks speech.

## What it does

- Welcome screen, then a chat with text, send, and microphone (`webkitSpeechRecognition`, with a clear listening state and a typed fallback).
- Suggested questions: the cross, the Eucharist, how to pray, suffering, Mary.
- Each answer gives the first, most obvious reason, with **one** official source in the **Sources** line. Extra citations stay hidden until you tap **Show more proof**, or say “more proof,” “show me more,” or “where else does it say that.”
- Bible links use the USCCB NABRE: `https://bible.usccb.org/bible/{slug}/{chapter}?{verse}`.
- Catechism links use the Vatican English CCC: `https://www.vatican.va/archive/ENG0015/__P{code}.HTM`.
- Spoken audio (via `AskJesus.speak(text)`) reads only the short answer, never the Sources line. Header voice toggle defaults to on. Play / pause / replay on each bubble.
- Menu: New conversation, Saved conversations (`localStorage`), About.

## Tests

```bash
node test/sources.test.mjs
```

Local project only — no remote, deploy, or publish.
