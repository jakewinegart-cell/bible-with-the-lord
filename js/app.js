(function () {
  const AJ = window.AskJesus;
  const STORE_KEY = "bible-with-the-lord.conversations";
  const CURRENT_KEY = "bible-with-the-lord.current-id";

  const chat = document.getElementById("chat");
  const form = document.getElementById("composer");
  const input = document.getElementById("input");
  const sendBtn = document.getElementById("send");
  const micBtn = document.getElementById("mic");
  const welcome = document.getElementById("welcome");
  const beginBtn = document.getElementById("begin");
  const statusEl = document.getElementById("status");
  const voiceToggle = document.getElementById("voiceToggle");
  const voiceLabel = document.getElementById("voiceLabel");
  const voiceIconOn = document.getElementById("voiceIconOn");
  const voiceIconOff = document.getElementById("voiceIconOff");
  const suggestions = document.getElementById("suggestions");
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("drawer");
  const backdrop = document.getElementById("backdrop");
  const closeDrawer = document.getElementById("closeDrawer");
  const newChatBtn = document.getElementById("newChat");
  const savedList = document.getElementById("savedList");
  const aboutBtn = document.getElementById("aboutBtn");
  const about = document.getElementById("about");

  let started = false;
  let bubbleSeq = 0;
  let conversation = newConversation();
  const controllers = {};
  let activeId = null;
  let recognition = null;
  let listening = false;
  let typingTimer = null;

  function nowId() {
    return "c-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
  }

  function newConversation() {
    return { id: nowId(), title: "New conversation", createdAt: Date.now(), updatedAt: Date.now(), messages: [] };
  }

  function loadAll() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || "[]") || [];
    } catch (e) {
      return [];
    }
  }

  function saveAll(list) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function persistCurrent() {
    if (!conversation.messages.length) return;
    conversation.updatedAt = Date.now();
    const firstYou = conversation.messages.find(function (m) { return m.role === "you"; });
    if (firstYou) conversation.title = firstYou.text.slice(0, 48);
    const list = loadAll().filter(function (c) { return c.id !== conversation.id; });
    list.unshift(conversation);
    saveAll(list);
    try { localStorage.setItem(CURRENT_KEY, conversation.id); } catch (e) {}
    renderSaved();
  }

  function historyForModel() {
    return conversation.messages.map(function (m) {
      return { role: m.role, id: m.id, text: m.text, more: m.more, citations: m.citations, kind: m.kind };
    });
  }

  function setStatus(msg, kind) {
    statusEl.textContent = msg || "";
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function syncVoiceToggle() {
    const on = AJ.isVoiceEnabled();
    voiceToggle.setAttribute("aria-pressed", on ? "true" : "false");
    voiceToggle.title = on ? "Turn voice off" : "Turn voice on";
    voiceLabel.textContent = on ? "Voice on" : "Voice off";
    voiceIconOn.hidden = !on;
    voiceIconOff.hidden = on;
  }
  AJ.onVoiceEnabledChange = syncVoiceToggle;
  syncVoiceToggle();
  voiceToggle.addEventListener("click", function () {
    AJ.unlockSpeech();
    AJ.setVoiceEnabled(!AJ.isVoiceEnabled());
    syncVoiceToggle();
  });

  function resizeInput() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  }
  input.addEventListener("input", resizeInput);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  function paragraphize(text) {
    return String(text || "")
      .trim()
      .split(/\n{2,}/)
      .map(function (p) {
        return "<p>" + AJ.escapeHtml(p.trim()).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
  }

  function chipHtml(cite) {
    const label = AJ.citationLabel(cite);
    const href = AJ.citationHref(cite);
    const note = cite.note ? AJ.escapeHtml(cite.note) + " " : "";
    const official = cite.type === "ccc" ? "Read this paragraph at the Vatican" : "Read this verse at the USCCB (NABRE)";
    return (
      '<button type="button" class="chip" aria-expanded="false">' +
      '<span class="chip-ref">' + AJ.escapeHtml(label) + "</span>" +
      '<span class="chip-body">' + note +
      '<a href="' + AJ.escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + official + "</a></span></button>"
    );
  }

  function proofHtml(cite) {
    const note = cite.note ? "<p>" + AJ.escapeHtml(cite.note) + "</p>" : "";
    return '<div class="proof-item">' + note + AJ.sourcesHtml([cite]) + "</div>";
  }

  function iconPlay() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  }
  function iconPause() {
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  }
  function iconReplay() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  }

  function addYouBubble(text) {
    const row = document.createElement("article");
    row.className = "row you";
    row.innerHTML = '<div class="who">You</div><div class="bubble"></div>';
    row.querySelector(".bubble").textContent = text;
    chat.appendChild(row);
    row.scrollIntoView({ behavior: "smooth", block: "end" });
    conversation.messages.push({ role: "you", text: text, at: Date.now() });
  }

  function showTyping() {
    hideTyping();
    const row = document.createElement("article");
    row.className = "row jesus typing-row";
    row.id = "typingRow";
    row.innerHTML =
      '<div class="who">Jesus</div><div class="bubble typing" aria-label="Jesus is preparing a reply"><div class="dots"><span></span><span></span><span></span></div></div>';
    chat.appendChild(row);
    row.scrollIntoView({ behavior: "smooth", block: "end" });
  }

  function hideTyping() {
    const row = document.getElementById("typingRow");
    if (row) row.remove();
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
  }

  function addJesusBubble(entry, opts) {
    opts = opts || {};
    const id = "jesus-" + ++bubbleSeq;
    const spoken = AJ.stripSources(entry.spoken || entry.reply);
    const isMore = entry.kind === "more-proof";
    const row = document.createElement("article");
    row.className = "row jesus";
    row.dataset.id = id;

    let body = paragraphize(spoken);
    if (isMore && entry.proofs && entry.proofs.length) {
      body += '<div class="more-panel">' + entry.proofs.map(proofHtml).join("") + "</div>";
    }

    const cites = isMore ? [] : entry.citations || [];
    const chips = cites.length ? '<div class="chips">' + cites.map(chipHtml).join("") + "</div>" : "";
    const sources = cites.length ? AJ.sourcesHtml(cites) : "";
    const moreBtn =
      !isMore && entry.more && entry.more.length
        ? '<button type="button" class="more-proof" aria-expanded="false">Show more proof</button>' +
          '<div class="more-panel" hidden>' + entry.more.map(proofHtml).join("") + "</div>"
        : "";

    row.innerHTML =
      '<div class="who">Jesus</div>' +
      '<div class="bubble">' +
      body + chips + sources + moreBtn +
      '<div class="bubble-tools">' +
      '<button type="button" class="icon-btn btn-play" aria-label="Play this reply" title="Play">' + iconPlay() + "</button>" +
      '<button type="button" class="icon-btn btn-pause" aria-label="Pause" title="Pause" hidden>' + iconPause() + "</button>" +
      '<button type="button" class="icon-btn btn-replay" aria-label="Replay this reply" title="Replay">' + iconReplay() + "</button>" +
      "</div></div>";

    chat.appendChild(row);
    row.scrollIntoView({ behavior: "smooth", block: "end" });

    const playBtn = row.querySelector(".btn-play");
    const pauseBtn = row.querySelector(".btn-pause");

    function showPlaying(playing) {
      playBtn.hidden = playing;
      pauseBtn.hidden = !playing;
    }
    function hooks() {
      return {
        id: id,
        onstart: function () { activeId = id; showPlaying(true); },
        onend: function () { if (activeId === id) activeId = null; showPlaying(false); },
        onpause: function () { showPlaying(false); },
        onresume: function () { showPlaying(true); },
        onerror: function () { showPlaying(false); },
      };
    }
    function playThis(force) {
      AJ.unlockSpeech();
      if (!force && !AJ.isVoiceEnabled() && !opts.fromControl) return;
      controllers[id] = AJ.speak(spoken, hooks());
    }

    playBtn.addEventListener("click", function () {
      AJ.unlockSpeech();
      const cur = controllers[id];
      if (cur && cur.getStatus() === "paused") {
        cur.resume();
        showPlaying(true);
        return;
      }
      opts.fromControl = true;
      playThis(true);
    });
    pauseBtn.addEventListener("click", function () {
      const cur = controllers[id];
      if (cur && cur.getStatus() === "playing") cur.pause();
      showPlaying(false);
    });
    row.querySelector(".btn-replay").addEventListener("click", function () {
      AJ.unlockSpeech();
      opts.fromControl = true;
      playThis(true);
    });
    row.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        const open = chip.getAttribute("aria-expanded") === "true";
        chip.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
    const moreToggle = row.querySelector(".more-proof");
    if (moreToggle) {
      moreToggle.addEventListener("click", function () {
        const panel = moreToggle.nextElementSibling;
        const open = moreToggle.getAttribute("aria-expanded") === "true";
        moreToggle.setAttribute("aria-expanded", open ? "false" : "true");
        moreToggle.textContent = open ? "Show more proof" : "Hide extra proof";
        if (panel) panel.hidden = open;
      });
    }

    if (AJ.isVoiceEnabled() && (started || opts.autoplay)) playThis(false);

    if (opts.record !== false) {
      conversation.messages.push({
        role: "jesus",
        id: entry.id,
        kind: entry.kind,
        text: spoken,
        citations: entry.citations || [],
        more: entry.more || [],
        proofs: entry.proofs || null,
        at: Date.now(),
      });
      persistCurrent();
    }
    return id;
  }

  function renderSuggestions() {
    const items = (AJ.pickSuggestions && AJ.pickSuggestions(5)) || [];
    suggestions.innerHTML = items.map(function (item) {
      return (
        '<button type="button" class="suggest" data-q="' +
        AJ.escapeHtml(item.q) +
        '">' +
        AJ.escapeHtml(item.label) +
        "</button>"
      );
    }).join("");
  }

  function setSuggestionsVisible(on) {
    if (on) renderSuggestions();
    suggestions.hidden = !on;
  }

  function begin() {
    AJ.unlockSpeech();
    started = true;
    welcome.hidden = true;
    if (!chat.childElementCount) {
      addJesusBubble(AJ.getGreeting(), { autoplay: true });
      setSuggestionsVisible(true);
    }
    input.focus();
  }
  beginBtn.addEventListener("click", begin);

  const replyQueue = [];
  let answering = false;

  function enqueueReply(entry) {
    replyQueue.push(entry);
    pumpQueue();
  }

  function pumpQueue() {
    if (answering) return;
    const entry = replyQueue.shift();
    if (!entry) return;
    answering = true;
    showTyping();
    typingTimer = setTimeout(function () {
      hideTyping();
      addJesusBubble(entry, { autoplay: true });
      answering = false;
      pumpQueue();
    }, 650);
  }

  function submitQuestion(raw) {
    const text = String(raw || "").trim();
    if (!text) return;
    AJ.unlockSpeech();
    started = true;
    welcome.hidden = true;
    setSuggestionsVisible(false);
    addYouBubble(text);
    input.value = "";
    resizeInput();
    const entry = AJ.getReply(text, historyForModel());
    enqueueReply(entry);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    AJ.unlockSpeech();
    submitQuestion(input.value);
  });
  sendBtn.addEventListener("click", function () { AJ.unlockSpeech(); });

  suggestions.addEventListener("click", function (e) {
    const btn = e.target.closest(".suggest");
    if (!btn) return;
    AJ.unlockSpeech();
    submitQuestion(btn.getAttribute("data-q"));
  });

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (Rec) {
    recognition = new Rec();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = function () {
      listening = true;
      micBtn.classList.add("listening");
      micBtn.setAttribute("aria-pressed", "true");
      setStatus("Listening… speak your question", "listening");
    };
    recognition.onresult = function (ev) {
      let finalText = "";
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t;
        else interim += t;
      }
      if (finalText) input.value = finalText;
      else if (interim) input.value = interim;
      resizeInput();
    };
    recognition.onerror = function (ev) {
      listening = false;
      micBtn.classList.remove("listening");
      micBtn.setAttribute("aria-pressed", "false");
      if (ev.error === "not-allowed") setStatus("Microphone permission is needed to speak your question.");
      else if (ev.error !== "no-speech") setStatus("I could not hear that. You can type instead.");
      else setStatus("");
    };
    recognition.onend = function () {
      const shouldSend = listening;
      listening = false;
      micBtn.classList.remove("listening");
      micBtn.setAttribute("aria-pressed", "false");
      setStatus("");
      const text = input.value.trim();
      if (shouldSend && text) submitQuestion(text);
    };
  } else {
    micBtn.title = "Voice input is not available in this browser";
  }

  micBtn.addEventListener("click", function () {
    AJ.unlockSpeech();
    if (!recognition) {
      setStatus("Voice input is not available here. You can type your question.");
      micBtn.setAttribute("aria-pressed", "false");
      return;
    }
    if (listening) {
      listening = false;
      try { recognition.stop(); } catch (e) {}
      return;
    }
    try { recognition.start(); } catch (e) { setStatus("Could not start the microphone. You can type instead."); }
  });

  function openDrawer() {
    drawer.hidden = false;
    backdrop.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
    renderSaved();
  }
  function hideDrawer() {
    drawer.hidden = true;
    backdrop.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", function () {
    if (drawer.hidden) openDrawer();
    else hideDrawer();
  });
  closeDrawer.addEventListener("click", hideDrawer);
  backdrop.addEventListener("click", hideDrawer);

  function renderSaved() {
    const list = loadAll();
    if (!list.length) {
      savedList.innerHTML = '<p class="saved-empty">No saved conversations yet.</p>';
      return;
    }
    savedList.innerHTML = list.map(function (c) {
      const when = new Date(c.updatedAt || c.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      return (
        '<div class="saved-row" data-id="' + AJ.escapeHtml(c.id) + '">' +
        '<button type="button" class="saved-open"><span class="t">' + AJ.escapeHtml(c.title || "Conversation") + '</span><span class="m">' + AJ.escapeHtml(when) + "</span></button>" +
        '<button type="button" class="saved-del" aria-label="Delete conversation">×</button></div>'
      );
    }).join("");
  }

  savedList.addEventListener("click", function (e) {
    const row = e.target.closest(".saved-row");
    if (!row) return;
    const id = row.getAttribute("data-id");
    if (e.target.closest(".saved-del")) {
      saveAll(loadAll().filter(function (c) { return c.id !== id; }));
      if (conversation.id === id) startFresh(false);
      renderSaved();
      return;
    }
    const found = loadAll().find(function (c) { return c.id === id; });
    if (found) loadConversation(found);
  });

  function clearChat() {
    hideTyping();
    AJ.stopSpeech();
    chat.innerHTML = "";
    bubbleSeq = 0;
  }

  function startFresh(showGreet) {
    persistCurrent();
    conversation = newConversation();
    clearChat();
    setSuggestionsVisible(true);
    if (showGreet !== false && started) addJesusBubble(AJ.getGreeting(), { autoplay: false });
    hideDrawer();
    input.focus();
  }

  function loadConversation(c) {
    persistCurrent();
    conversation = JSON.parse(JSON.stringify(c));
    clearChat();
    started = true;
    welcome.hidden = true;
    setSuggestionsVisible(false);
    c.messages.forEach(function (m) {
      if (m.role === "you") {
        const row = document.createElement("article");
        row.className = "row you";
        row.innerHTML = '<div class="who">You</div><div class="bubble"></div>';
        row.querySelector(".bubble").textContent = m.text;
        chat.appendChild(row);
      } else {
        addJesusBubble({
          id: m.id,
          kind: m.kind,
          reply: m.text,
          spoken: m.text,
          citations: m.citations || [],
          more: m.more || [],
          proofs: m.proofs || null,
        }, { autoplay: false, record: false });
      }
    });
    hideDrawer();
  }

  newChatBtn.addEventListener("click", function () { startFresh(true); });
  aboutBtn.addEventListener("click", function () {
    about.hidden = !about.hidden;
  });

  renderSaved();
})();
