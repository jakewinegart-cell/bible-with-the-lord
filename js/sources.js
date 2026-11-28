/* Official citation URL builders.
 * Bible (NABRE): https://bible.usccb.org/bible/{slug}/{chapter}?{verse}
 * Catechism:     https://www.vatican.va/archive/ENG0015/__P{code}.HTM
 * Both patterns were verified with curl (HTTP 200, expected content).
 */
(function (global) {
  const AJ = (global.AskJesus = global.AskJesus || {});

  const BIBLE_HOME = "https://bible.usccb.org/bible";
  const CCC_INDEX = "https://www.vatican.va/archive/ENG0015/_INDEX.HTM";
  const CCC_PAGE = "https://www.vatican.va/archive/ENG0015/__P";

  /* Slugs taken from the official USCCB book list at bible.usccb.org/bible */
  const BOOK_SLUGS = {
    genesis: "Genesis",
    exodus: "Exodus",
    leviticus: "Leviticus",
    numbers: "Numbers",
    deuteronomy: "Deuteronomy",
    joshua: "Joshua",
    judges: "Judges",
    ruth: "Ruth",
    "1samuel": "1 Samuel",
    "2samuel": "2 Samuel",
    "1kings": "1 Kings",
    "2kings": "2 Kings",
    "1chronicles": "1 Chronicles",
    "2chronicles": "2 Chronicles",
    ezra: "Ezra",
    nehemiah: "Nehemiah",
    tobit: "Tobit",
    judith: "Judith",
    esther: "Esther",
    "1maccabees": "1 Maccabees",
    "2maccabees": "2 Maccabees",
    job: "Job",
    psalms: "Psalms",
    proverbs: "Proverbs",
    ecclesiastes: "Ecclesiastes",
    songofsongs: "Song of Songs",
    wisdom: "Wisdom",
    sirach: "Sirach",
    isaiah: "Isaiah",
    jeremiah: "Jeremiah",
    lamentations: "Lamentations",
    baruch: "Baruch",
    ezekiel: "Ezekiel",
    daniel: "Daniel",
    hosea: "Hosea",
    joel: "Joel",
    amos: "Amos",
    obadiah: "Obadiah",
    jonah: "Jonah",
    micah: "Micah",
    nahum: "Nahum",
    habakkuk: "Habakkuk",
    zephaniah: "Zephaniah",
    haggai: "Haggai",
    zechariah: "Zechariah",
    malachi: "Malachi",
    matthew: "Matthew",
    mark: "Mark",
    luke: "Luke",
    john: "John",
    acts: "Acts",
    romans: "Romans",
    "1corinthians": "1 Corinthians",
    "2corinthians": "2 Corinthians",
    galatians: "Galatians",
    ephesians: "Ephesians",
    philippians: "Philippians",
    colossians: "Colossians",
    "1thessalonians": "1 Thessalonians",
    "2thessalonians": "2 Thessalonians",
    "1timothy": "1 Timothy",
    "2timothy": "2 Timothy",
    titus: "Titus",
    philemon: "Philemon",
    hebrews: "Hebrews",
    james: "James",
    "1peter": "1 Peter",
    "2peter": "2 Peter",
    "1john": "1 John",
    "2john": "2 John",
    "3john": "3 John",
    jude: "Jude",
    revelation: "Revelation",
  };

  const SLUG_BY_NAME = {};
  Object.keys(BOOK_SLUGS).forEach((slug) => {
    const name = BOOK_SLUGS[slug];
    SLUG_BY_NAME[name.toLowerCase()] = slug;
    SLUG_BY_NAME[slug] = slug;
    SLUG_BY_NAME[name.replace(/\s+/g, "").toLowerCase()] = slug;
  });
  /* Common aliases */
  Object.assign(SLUG_BY_NAME, {
    "song of solomon": "songofsongs",
    canticles: "songofsongs",
    "canticle of canticles": "songofsongs",
    "qoheleth": "ecclesiastes",
    "ecclesiasticus": "sirach",
    "wisdom of solomon": "wisdom",
    "acts of the apostles": "acts",
    "psalm": "psalms",
    "ps": "psalms",
    "mt": "matthew",
    "mk": "mark",
    "lk": "luke",
    "jn": "john",
    "gn": "genesis",
    "ex": "exodus",
    "lv": "leviticus",
    "nm": "numbers",
    "dt": "deuteronomy",
    "rom": "romans",
    "1 cor": "1corinthians",
    "2 cor": "2corinthians",
    "rev": "revelation",
    "apoc": "revelation",
    "apocalypse": "revelation",
  });

  function bookSlug(book) {
    if (!book) return null;
    const key = String(book).trim().toLowerCase().replace(/[\s_]+/g, " ");
    const compact = key.replace(/\s+/g, "");
    return SLUG_BY_NAME[key] || SLUG_BY_NAME[compact] || null;
  }

  function bookTitle(book) {
    const slug = bookSlug(book) || String(book || "").toLowerCase().replace(/\s+/g, "");
    return BOOK_SLUGS[slug] || String(book || "");
  }

  /**
   * USCCB NABRE deep link.
   * Pattern (verified): https://bible.usccb.org/bible/john/3?16
   * Use lowercase concatenated slugs (1corinthians, not 1-corinthians).
   * Verse is a query parameter, not a colon path (john/3:16 redirects).
   */
  function bibleUrl(book, chapter, verse) {
    const slug = bookSlug(book);
    if (!slug || !chapter) return BIBLE_HOME;
    let url = BIBLE_HOME + "/" + slug + "/" + String(chapter);
    if (verse) url += "?" + String(verse);
    return url;
  }

  function bibleLabel(book, chapter, verse, endVerse) {
    const title = bookTitle(book);
    if (!chapter) return title + " (NABRE)";
    let loc = title + " " + chapter;
    if (verse) {
      loc += ":" + verse;
      if (endVerse && endVerse !== verse) loc += "–" + endVerse;
    }
    return loc + " (NABRE)";
  }

  function cccCode(para) {
    const n = Number(para);
    const ranges = AJ.CCC_RANGES || [];
    for (let i = 0; i < ranges.length; i++) {
      const a = ranges[i][0],
        b = ranges[i][1],
        code = ranges[i][2];
      if (n >= a && n <= b) return code;
    }
    return null;
  }

  /**
   * Official Vatican English CCC page for a paragraph number.
   * Pattern (verified): https://www.vatican.va/archive/ENG0015/__P{code}.HTM
   * Pages group several paragraphs; there is no per-paragraph anchor, so the
   * link opens the official page that contains the cited paragraph.
   */
  function cccUrl(para) {
    const code = cccCode(para);
    if (!code) return CCC_INDEX;
    return CCC_PAGE + code + ".HTM";
  }

  function cccLabel(para, endPara) {
    const n = Number(para);
    if (endPara && Number(endPara) !== n) return "CCC " + n + "–" + endPara;
    return "CCC " + n;
  }

  function citationHref(cite) {
    if (!cite) return BIBLE_HOME;
    if (cite.type === "ccc") return cccUrl(cite.para);
    return bibleUrl(cite.book, cite.chapter, cite.verse);
  }

  function citationLabel(cite) {
    if (!cite) return "Sources";
    if (cite.type === "ccc") return cccLabel(cite.para, cite.endPara);
    return bibleLabel(cite.book, cite.chapter, cite.verse, cite.endVerse);
  }

  /**
   * Visible Sources line: clickable official links, opening in a new tab.
   * Always rendered, including for the greeting and the fallback reply.
   */
  function sourcesHtml(citations) {
    const list = Array.isArray(citations) && citations.length
      ? citations
      : [
          { type: "bible", book: "matthew", chapter: 7, verse: 7 },
          { type: "ccc", para: 1 },
        ];
    const seen = new Set();
    const anchors = [];
    list.forEach((cite) => {
      const href = citationHref(cite);
      const label = citationLabel(cite);
      const key = href + "|" + label;
      if (seen.has(key)) return;
      seen.add(key);
      anchors.push(
        '<a href="' +
          escapeAttr(href) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(label) +
          "</a>"
      );
    });
    return (
      '<p class="sources"><span class="sources-label">Sources</span> ' +
      anchors.join('<span class="sources-sep"> · </span>') +
      "</p>"
    );
  }

  function sourcesPlain(citations) {
    const list = Array.isArray(citations) ? citations : [];
    return "Sources: " + list.map(citationLabel).join("; ");
  }

  /** Remove a trailing Sources line so it is never read aloud. */
  function stripSources(text) {
    if (!text) return "";
    return String(text)
      .replace(/\n+Sources\s*[:：].*$/is, "")
      .replace(/\n+Sources\s*$/is, "")
      .trim();
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, "&#39;");
  }

  AJ.BIBLE_HOME = BIBLE_HOME;
  AJ.CCC_INDEX = CCC_INDEX;
  AJ.BOOK_SLUGS = BOOK_SLUGS;
  AJ.bookSlug = bookSlug;
  AJ.bookTitle = bookTitle;
  AJ.bibleUrl = bibleUrl;
  AJ.bibleLabel = bibleLabel;
  AJ.cccCode = cccCode;
  AJ.cccUrl = cccUrl;
  AJ.cccLabel = cccLabel;
  AJ.citationHref = citationHref;
  AJ.citationLabel = citationLabel;
  AJ.sourcesHtml = sourcesHtml;
  AJ.sourcesPlain = sourcesPlain;
  AJ.stripSources = stripSources;
  AJ.escapeHtml = escapeHtml;
})(window);
