/* Canned Catholic replies, plus getReply(question, history) — the single
 * swap point for a later live model.
 *
 * System-prompt idea for a real AI later:
 *   You speak in the first person as Jesus, in a gentle pastoral voice,
 *   from a Catholic reading of Sacred Scripture (NABRE) and the Catechism
 *   of the Catholic Church. Give only the first and most obvious reason,
 *   in a short answer, and cite ONE primary source — the clearest verse
 *   or CCC paragraph — in the Sources line. Keep additional supporting
 *   citations in reserve and reveal them only if the person asks for more
 *   proof. Never claim to be literally Jesus; if the matter is grave,
 *   encourage them to speak with a priest. Do not invent citations.
 */
(function (global) {
  const AJ = (global.AskJesus = global.AskJesus || {});

  const bible = function (book, chapter, verse, endVerse, note) {
    return { type: "bible", book: book, chapter: chapter, verse: verse, endVerse: endVerse, note: note };
  };
  const ccc = function (para, endPara, note) {
    return { type: "ccc", para: para, endPara: endPara, note: note };
  };

  const GREETING = {
    id: "greeting",
    reply: "Peace be with you. Ask, and you will receive. What is on your heart?",
    primary: bible("matthew", 7, 7, null, "Ask, and it will be given to you."),
    more: [
      bible("john", 14, 27, null, "I leave you my peace. Do not let your heart be troubled."),
      bible("matthew", 28, 20, null, "I am with you always, until the end of the age."),
      ccc(1, null, "God draws close to you and calls you to know and love him."),
    ],
  };

  const ENTRIES = [
    {
      id: "cross",
      keywords: ["cross", "crucifix", "why did you die", "why you died", "good friday", "passion", "you died for", "died for me", "sacrifice of the cross", "calvary", "crucified", "why the crucifixion"],
      reply: "I laid down my life for you. That is how much the Father loves you, and how far I would go to bring you home.",
      primary: bible("john", 3, 16, null, "God so loved the world that he gave his only Son."),
      more: [
        bible("john", 10, 17, 18, "I lay down my life in order to take it up again."),
        bible("romans", 5, 8, null, "While we were still sinners, Christ died for us."),
        ccc(599, 618, "The redemptive death of Christ, for us and for our salvation."),
      ],
    },
    {
      id: "eucharist",
      keywords: ["eucharist", "holy communion", "communion", "the host", "body and blood", "blessed sacrament", "receive communion", "what is the eucharist"],
      reply: "The Eucharist is my Body, given for you — not a symbol only, but my very self.",
      primary: bible("matthew", 26, 26, 28, "This is my body. This is my blood."),
      more: [
        bible("john", 6, 51, 58, "The bread that I will give is my flesh for the life of the world."),
        bible("luke", 22, 19, 20, "Do this in memory of me."),
        ccc(1324, null, "The Eucharist is the source and summit of the Christian life."),
        ccc(1374, 1376, "The real presence of Christ in the Eucharist."),
      ],
    },
    {
      id: "prayer",
      keywords: ["how to pray", "how do i pray", "teach me to pray", "how should i pray", "i don't know how to pray", "can't pray", "begin to pray", "start praying", "prayer life"],
      reply: "Begin simply. Speak to the Father as you are. I taught you the Our Father for this.",
      primary: bible("matthew", 6, 9, 13, "This is how you are to pray: Our Father…"),
      more: [
        bible("matthew", 6, 6, 8, "Pray in secret; the Father knows what you need."),
        bible("luke", 11, 1, 4, "Lord, teach us to pray."),
        ccc(2558, 2565, "Prayer is God's gift and a living relationship with him."),
        ccc(2759, null, "The Lord's Prayer."),
      ],
    },
    {
      id: "suffering",
      keywords: ["suffer", "suffering", "why do i hurt", "why is this happening", "why me", "i am in pain", "illness", "sickness", "why pain", "why do good people suffer"],
      reply: "I do not leave you alone in your pain. Come to me, and I will give you rest.",
      primary: bible("matthew", 11, 28, 30, "Come to me, all you who labor and are burdened, and I will give you rest."),
      more: [
        bible("2corinthians", 12, 9, null, "My grace is sufficient for you."),
        bible("john", 16, 33, null, "In the world you will have trouble, but take courage."),
        ccc(1500, 1505, "Christ the physician, close to the sick."),
        ccc(1521, null, "Uniting suffering to my Passion."),
      ],
    },
    {
      id: "mary",
      keywords: ["why mary", "honor mary", "why honor mary", "blessed mother", "mother of god", "our lady", "why do we honor mary", "devotion to mary", "why pray to mary"],
      reply: "She is my Mother, and from the Cross I gave her to you as well. She always leads you to me.",
      primary: bible("john", 19, 26, 27, "Behold, your mother."),
      more: [
        bible("luke", 1, 28, 38, "The Annunciation: Hail, favored one. May it be done."),
        bible("john", 2, 5, null, "Do whatever he tells you."),
        ccc(963, 971, "Mary, Mother of Christ and Mother of the Church."),
        ccc(2676, 2679, "Prayer with the Blessed Virgin, including the Hail Mary and the Rosary."),
      ],
    },
    {
      id: "confession",
      keywords: ["confession", "reconcile", "reconciliation", "penance", "absolution", "forgive me", "i sinned", "i have sinned", "mortal sin", "go to confession", "sacrament of confession", "can't forgive myself", "guilt", "guilty", "shame about sin"],
      reply: "Do not be afraid to come to Confession. I gave the apostles this authority so you would hear, clearly, that your sins are forgiven.",
      primary: bible("john", 20, 21, 23, "Whose sins you forgive are forgiven them."),
      more: [
        bible("luke", 15, 11, 32, "The father runs to the prodigal son."),
        bible("1john", 1, 9, null, "If we acknowledge our sins, he is faithful and just."),
        ccc(1446, null, "Christ instituted the sacrament of Penance."),
        ccc(1846, 1847, "The Gospel is the revelation of God's mercy."),
      ],
    },
    {
      id: "heaven",
      keywords: ["heaven", "what is heaven", "go to heaven", "what is heaven like", "eternal life", "beatific vision"],
      reply: "I am the resurrection and the life. I go to prepare a place for you.",
      primary: bible("john", 11, 25, 26, "I am the resurrection and the life."),
      more: [
        bible("john", 14, 2, 3, "In my Father's house there are many dwelling places. I go to prepare a place for you."),
        bible("revelation", 21, 4, null, "He will wipe every tear from their eyes."),
        ccc(1023, null, "Those who die in God's grace and friendship live forever with Christ."),
      ],
    },
    {
      id: "spirit",
      keywords: ["holy spirit", "holy ghost", "the spirit", "who is the holy spirit", "advocate", "paraclete", "comforter", "gift of the spirit"],
      reply: "The Father sends the Holy Spirit, the Advocate, to dwell in you and to teach you.",
      primary: bible("john", 14, 16, 17, "I will ask the Father, and he will give you another Advocate to be with you always."),
      more: [
        bible("john", 14, 26, null, "The Holy Spirit will teach you everything."),
        bible("matthew", 28, 19, null, "Baptize in the name of the Father, and of the Son, and of the Holy Spirit."),
        ccc(243, 248, "The Holy Spirit, revealed as another divine Person."),
      ],
    },
    {
      id: "church",
      keywords: ["the church", "catholic church", "why catholic", "why the church", "do i need church", "one true church", "body of christ the church", "why do i need the church"],
      reply: "I founded my Church on Peter, and the gates of the netherworld shall not prevail against it.",
      primary: bible("matthew", 16, 18, 19, "You are Peter, and upon this rock I will build my church."),
      more: [
        bible("john", 21, 15, 17, "Feed my sheep."),
        bible("acts", 2, 42, null, "They devoted themselves to the teaching of the apostles and to the breaking of the bread."),
        ccc(813, 822, "The Church is one."),
        ccc(830, 856, "The Church is catholic, sent to all."),
      ],
    },
    {
      id: "love",
      keywords: ["love my neighbor", "greatest commandment", "how should i love", "love one another", "charity", "the poor", "least of these", "what is love", "new commandment"],
      reply: "Love the Lord your God with all your heart, and your neighbor as yourself. That is the heart of the law.",
      primary: bible("matthew", 22, 37, 40, "The greatest commandments: love of God and love of neighbor."),
      more: [
        bible("john", 13, 34, 35, "Love one another as I have loved you."),
        bible("matthew", 25, 31, 40, "Whatever you did for one of these least brothers of mine, you did for me."),
        ccc(1822, 1829, "Charity, the soul of holiness."),
      ],
    },
    {
      id: "trinity",
      keywords: ["trinity", "the trinity", "what is the trinity", "three persons", "three persons one god", "father son and holy spirit", "triune", "holy trinity", "one god three"],
      reply: "The Father, the Son, and the Holy Spirit are one God, not three gods — three Persons, one divine nature.",
      primary: bible("matthew", 28, 19, null, "Baptize in the name of the Father, and of the Son, and of the Holy Spirit."),
      more: [
        bible("john", 14, 16, 17, "I will ask the Father, and he will give you another Advocate."),
        bible("2corinthians", 13, 13, null, "The grace of the Lord Jesus Christ, the love of God, and the fellowship of the holy Spirit."),
        ccc(232, null, "The mystery of the Most Holy Trinity is the central mystery of Christian faith and life."),
        ccc(253, 255, "The Trinity is One: three Persons, one God."),
      ],
    },
    {
      id: "divinity",
      keywords: ["who are you", "who is jesus", "are you god", "are you truly god", "divinity", "son of god", "are you really god", "true god", "true god and true man", "incarnate son", "who is christ", "are you the messiah"],
      reply: "I am the Son of the Father, true God and true man. The Father and I are one.",
      primary: bible("john", 10, 30, null, "The Father and I are one."),
      more: [
        bible("john", 1, 1, 14, "In the beginning was the Word… and the Word became flesh."),
        bible("john", 8, 58, null, "Before Abraham came to be, I AM."),
        bible("john", 14, 6, null, "I am the way and the truth and the life."),
        ccc(454, 469, "Jesus is true God and true man, the eternal Son made flesh."),
      ],
    },
    {
      id: "resurrection",
      keywords: ["resurrection", "did you rise", "rise from the dead", "risen from the dead", "easter", "empty tomb", "are you risen", "did you really rise", "you rose", "risen lord"],
      reply: "I am truly risen from the dead. This is the Father's victory, and it is the crowning truth of your faith in me.",
      primary: bible("matthew", 28, 6, null, "He is not here, for he has been raised, just as he said."),
      more: [
        bible("luke", 24, 5, 7, "Why do you seek the living one among the dead? He is not here, but he has been raised."),
        bible("1corinthians", 15, 3, 4, "Christ died, was buried, and was raised on the third day."),
        bible("john", 20, 27, 29, "Do not be unbelieving, but believe."),
        ccc(638, null, "The Resurrection of Jesus is the crowning truth of our faith in Christ."),
      ],
    },
    {
      id: "baptism",
      keywords: ["baptism", "baptized", "be baptized", "why baptism", "christening", "born of water", "sacrament of baptism", "why should i be baptized", "infant baptism"],
      reply: "Baptism is the beginning of new life in me. You are born of water and the Spirit, and you become a child of the Father.",
      primary: bible("john", 3, 5, null, "No one can enter the kingdom of God without being born of water and Spirit."),
      more: [
        bible("matthew", 28, 19, 20, "Go, therefore, and make disciples of all nations, baptizing them."),
        bible("acts", 2, 38, null, "Repent and be baptized, every one of you, in the name of Jesus Christ."),
        ccc(1213, null, "Holy Baptism is the basis of the whole Christian life."),
      ],
    },
    {
      id: "confirmation",
      keywords: ["confirmation", "what is confirmation", "confirmed", "sacrament of confirmation", "seal of the spirit", "chrism"],
      reply: "Confirmation completes Baptism and seals you with the gift of the Holy Spirit, so you can bear witness to me.",
      primary: ccc(1285, null, "Baptism, the Eucharist, and Confirmation together constitute the sacraments of Christian initiation."),
      more: [
        bible("acts", 8, 14, 17, "They laid hands on them and they received the holy Spirit."),
        bible("acts", 2, 1, 4, "At Pentecost the Spirit came upon the disciples."),
        ccc(1302, 1305, "The effects of Confirmation: the Spirit, a mark, and strength to confess the faith."),
      ],
    },
    {
      id: "mass",
      keywords: ["the mass", "what is the mass", "what is mass", "holy mass", "go to mass", "why mass", "why do we go to mass", "sunday mass", "the holy sacrifice"],
      reply: "The Mass is the sacrifice of my Cross made present, and a sacred banquet in which I give myself to you.",
      primary: ccc(1366, null, "The Eucharist is a sacrifice because it re-presents the sacrifice of the cross."),
      more: [
        bible("1corinthians", 11, 26, null, "As often as you eat this bread and drink the cup, you proclaim the death of the Lord until he comes."),
        bible("luke", 22, 19, 20, "Do this in memory of me."),
        ccc(1330, 1332, "The Mass is called Holy Sacrifice, Communion, and Holy Mass."),
        ccc(1382, null, "The Mass is at the same time the sacrifice and the sacred banquet."),
      ],
    },
    {
      id: "real-presence",
      keywords: ["real presence", "transubstantiation", "is it really your body", "really your body", "really present", "truly present", "is the eucharist really", "is communion really", "how can bread be you", "substance of bread", "accidents of bread"],
      reply: "Yes. In the Eucharist I am truly, really, and substantially present — Body, Blood, soul, and divinity.",
      primary: ccc(1374, null, "In the Eucharist the whole Christ is truly, really, and substantially contained."),
      more: [
        bible("john", 6, 55, 56, "For my flesh is true food, and my blood is true drink."),
        bible("matthew", 26, 26, 28, "This is my body. This is my blood."),
        ccc(1376, null, "Transubstantiation: the change of the whole substance of bread and wine into my Body and Blood."),
      ],
    },
    {
      id: "purgatory",
      keywords: ["purgatory", "what is purgatory", "pray for the dead", "souls in purgatory", "purification after death", "is there purgatory"],
      reply: "Those who die in God's grace, yet still need purification, are assured of heaven. They are purified so they may see God face to face. You can pray for them.",
      primary: ccc(1030, null, "All who die in God's grace and friendship, but still imperfectly purified, undergo purification."),
      more: [
        bible("2maccabees", 12, 46, null, "Thus he made atonement for the dead that they might be absolved from their sin."),
        bible("1corinthians", 3, 15, null, "If someone's work is burned up, the person will be saved, but only as through fire."),
        ccc(1031, 1032, "The Church calls this final purification purgatory, and commends prayer for the dead."),
      ],
    },
    {
      id: "hell",
      keywords: ["hell", "what is hell", "is there a hell", "damnation", "eternal separation", "go to hell"],
      reply: "Hell is the state of definitive self-exclusion from God, chosen by a person who dies unrepentant in mortal sin. The Father does not will it; he wills your salvation.",
      primary: ccc(1033, null, "This state of definitive self-exclusion from communion with God and the blessed is called hell."),
      more: [
        bible("matthew", 25, 41, 46, "Depart from me… these will go off to eternal punishment, but the righteous to eternal life."),
        bible("2peter", 3, 9, null, "The Lord is patient with you, not wishing that any should perish but that all should come to repentance."),
        ccc(1035, 1037, "The teaching of the Church affirms the existence of hell and the Father's will that none be lost."),
      ],
    },
    {
      id: "saints",
      keywords: ["saints", "pray to the saints", "praying to saints", "should i pray to saints", "intercession of the saints", "communion of saints", "why saints", "patron saint"],
      reply: "The saints are not rivals to me. They are my friends, alive in me, and they pray with you and for you.",
      primary: ccc(956, null, "The intercession of the saints: they do not cease to intercede with the Father for us."),
      more: [
        bible("hebrews", 12, 1, null, "We are surrounded by so great a cloud of witnesses."),
        bible("revelation", 5, 8, null, "The prayers of the holy ones, held in golden bowls."),
        ccc(946, 962, "The communion of saints."),
        ccc(2683, null, "The witnesses who have preceded us in the kingdom enter into the liturgy of heaven and intercede."),
      ],
    },
    {
      id: "angels",
      keywords: ["angel", "angels", "guardian angel", "guardian angels", "do i have a guardian angel", "what are angels", "holy angels"],
      reply: "Yes. The Father gives his angels charge over you. Beside you stands a guardian, leading you toward life.",
      primary: bible("matthew", 18, 10, null, "Their angels in heaven always look upon the face of my heavenly Father."),
      more: [
        bible("psalms", 91, 11, null, "For he commands his angels with regard to you, to guard you wherever you go."),
        bible("hebrews", 1, 14, null, "Are they not all ministering spirits sent to serve, for the sake of those who are to inherit salvation?"),
        ccc(336, null, "Beside each believer stands an angel as protector and shepherd leading him to life."),
        ccc(328, 336, "The existence of angels is a truth of faith."),
      ],
    },
    {
      id: "rosary",
      keywords: ["rosary", "the rosary", "pray the rosary", "how do i pray the rosary", "holy rosary", "hail mary prayer", "mysteries of the rosary"],
      reply: "The Rosary is a way of walking with my Mother through my life, death, and resurrection. She always leads you to me.",
      primary: ccc(2678, null, "Medieval piety in the West developed the prayer of the rosary as a popular form of contemplation."),
      more: [
        bible("luke", 1, 28, null, "Hail, favored one! The Lord is with you."),
        bible("luke", 1, 42, 43, "Blessed are you among women, and blessed is the fruit of your womb."),
        bible("luke", 2, 19, null, "Mary kept all these things, reflecting on them in her heart."),
        ccc(971, null, "The Church's devotion to the Blessed Virgin is intrinsic to Christian worship."),
      ],
    },
    {
      id: "immaculate-conception",
      keywords: ["immaculate conception", "immaculate", "conceived without sin", "mary without sin", "mary sinless", "full of grace", "what is the immaculate conception"],
      reply: "From the first moment of her conception, my Mother was preserved from original sin, by the grace I would win for her, so she could be a pure dwelling for me.",
      primary: ccc(491, null, "Mary was redeemed from the moment of her conception and preserved immune from all stain of original sin."),
      more: [
        bible("luke", 1, 28, null, "Hail, favored one! The Lord is with you."),
        ccc(490, 493, "The dogma of the Immaculate Conception."),
        ccc(508, null, "From among the descendants of Eve, God chose the Virgin Mary to be the Mother of his Son."),
      ],
    },
    {
      id: "assumption",
      keywords: ["assumption", "assumption of mary", "assumed into heaven", "mary assumed", "mary body and soul", "dormition", "what is the assumption"],
      reply: "When her earthly life was finished, my Mother was taken up, body and soul, into heavenly glory.",
      primary: ccc(966, null, "The Immaculate Virgin was taken up body and soul into heavenly glory when her earthly life was finished."),
      more: [
        bible("revelation", 12, 1, null, "A woman clothed with the sun, with the moon under her feet, and on her head a crown of twelve stars."),
        ccc(974, null, "She already shares in the glory of her Son's Resurrection, anticipating the resurrection of all members of his Body."),
      ],
    },
    {
      id: "pope",
      keywords: ["pope", "the pope", "who is the pope", "holy father", "successor of peter", "bishop of rome", "papacy", "why a pope", "what is the pope"],
      reply: "The Pope is the successor of Peter, the visible source of unity for my Church on earth.",
      primary: ccc(882, null, "The Pope, Bishop of Rome and Peter's successor, is the perpetual and visible source and foundation of unity."),
      more: [
        bible("matthew", 16, 18, 19, "You are Peter, and upon this rock I will build my church. I will give you the keys to the kingdom of heaven."),
        bible("john", 21, 15, 17, "Feed my lambs. Tend my sheep. Feed my sheep."),
        ccc(880, 882, "The episcopal college and its head, the Pope."),
      ],
    },
    {
      id: "scripture-tradition",
      keywords: ["scripture and tradition", "sacred tradition", "tradition", "bible alone", "sola scriptura", "why tradition", "deposit of faith", "oral tradition", "scripture and sacred tradition", "why do we have tradition"],
      reply: "Sacred Scripture and Sacred Tradition come from the same divine wellspring. Hold fast to both, as the apostles handed them on.",
      primary: bible("2thessalonians", 2, 15, null, "Stand firm and hold fast to the traditions that you were taught, either by an oral statement or by a letter of ours."),
      more: [
        bible("2timothy", 3, 16, 17, "All scripture is inspired by God and is useful for teaching."),
        bible("john", 21, 25, null, "There are also many other things that Jesus did, which if recorded one by one, the world itself could not contain the books."),
        ccc(80, 83, "Sacred Tradition and Sacred Scripture are bound closely together and communicate one with the other."),
      ],
    },
    {
      id: "sin-grace",
      keywords: ["what is grace", "what is sin", "sin and grace", "original sin", "mortal and venial", "venial sin", "state of grace", "gods grace", "why grace"],
      reply: "Sin wounds your life with the Father. Grace is his free, undeserved help — a gift that heals you and makes you holy.",
      primary: ccc(1996, null, "Grace is favor, the free and undeserved help that God gives us to respond to his call to become children of God."),
      more: [
        bible("romans", 6, 23, null, "For the wages of sin is death, but the gift of God is eternal life in Christ Jesus our Lord."),
        bible("romans", 5, 20, 21, "Where sin increased, grace overflowed all the more."),
        ccc(1849, 1850, "Sin is an offense against reason, truth, and right conscience, and against God."),
        ccc(1855, 1864, "Mortal sin and venial sin."),
      ],
    },
    {
      id: "salvation",
      keywords: ["how am i saved", "how to be saved", "salvation", "faith and works", "faith alone", "sola fide", "are we saved by faith", "justification", "what must i do to be saved", "once saved always saved"],
      reply: "You are saved by the Father's grace, through faith — a gift, not a wage. That faith is meant to work through love, and to bear good fruit in me.",
      primary: bible("ephesians", 2, 8, 10, "By grace you have been saved through faith… created in Christ Jesus for the good works that God has prepared."),
      more: [
        bible("galatians", 5, 6, null, "The only thing that counts is faith working through love."),
        bible("james", 2, 24, 26, "A person is justified by works and not by faith alone. Faith without works is dead."),
        bible("acts", 16, 30, 31, "What must I do to be saved? Believe in the Lord Jesus."),
        ccc(1987, 1996, "Justification and grace, the work of God's mercy."),
        ccc(2010, 2011, "We can merit for ourselves and others the graces needed, only because of our communion with Christ."),
      ],
    },
    {
      id: "silence",
      keywords: ["god feels silent", "god is silent", "why is god silent", "can't feel god", "cannot feel you", "feel far from god", "where are you", "dark night", "spiritual dryness", "you feel far", "prayer when god is silent", "do you hear me"],
      reply: "I know the silence. From the Cross I prayed, “My God, my God, why have you forsaken me?” I have not left you, even when you cannot feel me.",
      primary: bible("matthew", 27, 46, null, "My God, my God, why have you forsaken me?"),
      more: [
        bible("psalms", 22, 2, null, "My God, my God, why have you abandoned me? Why so far from my call for help?"),
        bible("matthew", 28, 20, null, "I am with you always, until the end of the age."),
        bible("psalms", 23, 4, null, "Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me."),
        ccc(2559, 2560, "Humility is the foundation of prayer. God thirsts that we may thirst for him."),
      ],
    },
    {
      id: "anxiety",
      keywords: ["anxiety", "anxious", "afraid", "fear", "worried", "worry", "i am scared", "panic", "do not be afraid", "fear and anxiety", "i am anxious", "troubled heart", "stress"],
      reply: "Do not let your heart be troubled or afraid. My peace I give you — not as the world gives.",
      primary: bible("john", 14, 27, null, "Peace I leave with you; my peace I give to you. Do not let your hearts be troubled or afraid."),
      more: [
        bible("matthew", 6, 25, 34, "Do not worry about your life… Do not worry about tomorrow."),
        bible("philippians", 4, 6, 7, "Have no anxiety at all, but in everything, by prayer and petition, with thanksgiving, make your requests known to God."),
        bible("isaiah", 41, 10, null, "Do not fear: I am with you."),
        bible("1peter", 5, 7, null, "Cast all your worries upon him because he cares for you."),
      ],
    },
    {
      id: "forgive-others",
      keywords: ["forgive others", "forgive someone", "forgive him", "forgive her", "forgive them", "how do i forgive", "can't forgive", "cannot forgive", "forgiveness of others", "love my enemies", "forgive my enemy", "someone hurt me"],
      reply: "Forgive, as you have been forgiven. If you forgive others their trespasses, your heavenly Father will forgive you.",
      primary: bible("matthew", 6, 14, 15, "If you forgive others their transgressions, your heavenly Father will forgive you."),
      more: [
        bible("luke", 23, 34, null, "Father, forgive them, they know not what they do."),
        bible("matthew", 18, 21, 22, "Not seven times, but seventy-seven times."),
        bible("matthew", 5, 44, null, "Love your enemies, and pray for those who persecute you."),
        ccc(2840, 2845, "Forgiveness is the condition for receiving the Father's forgiveness in the Lord's Prayer."),
      ],
    },
    {
      id: "marriage",
      keywords: ["marriage", "matrimony", "husband", "wife", "wedding", "what is marriage", "sacrament of marriage", "divorce", "what god has joined", "married"],
      reply: "Marriage is a covenant of faithful love, joined by God. What God has joined together, no human being must separate.",
      primary: bible("matthew", 19, 6, null, "So they are no longer two, but one flesh. Therefore, what God has joined together, no human being must separate."),
      more: [
        bible("genesis", 2, 24, null, "That is why a man leaves his father and mother and clings to his wife, and the two of them become one body."),
        bible("ephesians", 5, 25, 32, "Husbands, love your wives, even as Christ loved the church."),
        ccc(1601, null, "The matrimonial covenant, by which a man and a woman establish between themselves a partnership of the whole of life."),
        ccc(1643, null, "Conjugal love involves a totality, faithfulness, and openness to life."),
      ],
    },
    {
      id: "grief",
      keywords: ["lost someone", "loved one died", "someone died", "death of a loved one", "passed away", "grieve", "grieving", "mourning", "funeral", "i lost my", "my mom died", "my dad died", "bereavement", "someone i love"],
      reply: "I wept at the tomb of my friend Lazarus. Your grief is dear to me. I am the resurrection and the life, and I will not waste a single tear.",
      primary: bible("john", 11, 35, null, "And Jesus wept."),
      more: [
        bible("john", 11, 25, 26, "I am the resurrection and the life; whoever believes in me, even if he dies, will live."),
        bible("john", 14, 1, 3, "Do not let your hearts be troubled. I go to prepare a place for you."),
        bible("wisdom", 3, 1, null, "The souls of the righteous are in the hand of God, and no torment shall touch them."),
        bible("revelation", 21, 4, null, "He will wipe every tear from their eyes, and there shall be no more death or mourning, wailing or pain."),
      ],
    },
    {
      id: "ten-commandments",
      keywords: ["ten commandments", "the commandments", "10 commandments", "decalogue", "what are the commandments", "the law", "thou shalt"],
      reply: "The commandments are the Father's gift, showing you how to love him and your neighbor. I did not come to abolish the law, but to fulfill it.",
      primary: bible("exodus", 20, 1, 17, "God delivered all these commandments… I am the LORD your God."),
      more: [
        bible("matthew", 5, 17, null, "Do not think that I have come to abolish the law or the prophets. I have come not to abolish but to fulfill."),
        bible("matthew", 22, 37, 40, "The whole law and the prophets depend on these two commandments."),
        bible("deuteronomy", 5, 6, 21, "The Decalogue given again through Moses."),
        ccc(2072, null, "Since they express man's fundamental duties toward God and neighbor, the Ten Commandments reveal grave obligations."),
      ],
    },
    {
      id: "lords-prayer",
      keywords: ["lord's prayer", "lords prayer", "our father", "the our father", "teach me the our father", "pater noster", "what is the lords prayer"],
      reply: "When you pray, say, “Our Father.” This is the prayer I taught you — the summary of the whole Gospel.",
      primary: bible("matthew", 6, 9, 13, "This is how you are to pray: Our Father in heaven, hallowed be your name…"),
      more: [
        bible("luke", 11, 1, 4, "Lord, teach us to pray… He said to them, 'When you pray, say: Father, hallowed be your name…'"),
        ccc(2759, null, "The Lord's Prayer is the prayer I taught the disciples."),
        ccc(2761, null, "The Lord's Prayer is truly the summary of the whole gospel."),
      ],
    },
    {
      id: "lent-fasting",
      keywords: ["lent", "fasting", "fast", "why do we fast", "ash wednesday", "why lent", "penance in lent", "forty days", "abstinence"],
      reply: "When you fast, do it for the Father, not for show. In Lent the Church intensifies this path of conversion, so that you may make room for me.",
      primary: bible("matthew", 6, 16, 18, "When you fast, do not look gloomy like the hypocrites… And your Father who sees what is hidden will repay you."),
      more: [
        bible("matthew", 4, 1, 2, "I fasted forty days and forty nights in the desert."),
        bible("joel", 2, 12, 13, "Return to me with your whole heart, with fasting, weeping, and mourning."),
        ccc(1438, null, "The seasons and days of penance, especially Lent, and each Friday, are intense moments of the Church's penitential practice."),
      ],
    },
    {
      id: "christmas",
      keywords: ["christmas", "why you came", "why did you come", "nativity", "incarnation", "word became flesh", "born in bethlehem", "why christmas", "reason for the season", "why were you born"],
      reply: "I came to dwell with you. The Word became flesh, for you and for your salvation.",
      primary: bible("john", 1, 14, null, "And the Word became flesh and made his dwelling among us."),
      more: [
        bible("luke", 2, 11, null, "For today in the city of David a savior has been born for you who is Messiah and Lord."),
        bible("matthew", 1, 23, null, "They shall name him Emmanuel, which means 'God is with us.'"),
        ccc(456, 460, "For us men and for our salvation he came down from heaven, and by the Holy Spirit was incarnate."),
      ],
    },
    {
      id: "second-coming",
      keywords: ["second coming", "come again", "end times", "end of the world", "when will you return", "last judgment", "day of the lord", "parousia", "when will you come again", "are we in the end times"],
      reply: "I will come again in glory. Of that day and hour no one knows, so stay awake, and do not be afraid.",
      primary: bible("matthew", 24, 36, null, "But of that day and hour no one knows, neither the angels of heaven, nor the Son, but the Father alone."),
      more: [
        bible("acts", 1, 11, null, "This Jesus who has been taken up from you into heaven will return in the same way as you have seen him going into heaven."),
        bible("matthew", 24, 30, 31, "They will see the Son of Man coming upon the clouds of heaven with power and great glory."),
        bible("john", 14, 3, null, "I will come back again and take you to myself, so that where I am you also may be."),
        bible("revelation", 22, 20, null, "Amen! Come, Lord Jesus!"),
        ccc(671, 677, "Christ already reigns, yet his kingdom will be fulfilled when he comes in glory."),
      ],
    },
    {
      id: "gods-will",
      keywords: ["gods will", "god's will", "know gods will", "how do i know gods will", "will of god", "discernment", "what does god want", "thy will be done", "how to discern", "what is god's plan"],
      reply: "You come to know the Father's will by a renewed mind and a faithful heart. Begin with prayer, the commandments, and the next act of love in front of you.",
      primary: bible("romans", 12, 2, null, "Be transformed by the renewal of your mind, that you may discern what is the will of God, what is good and pleasing and perfect."),
      more: [
        bible("1thessalonians", 4, 3, null, "This is the will of God, your holiness."),
        bible("matthew", 6, 10, null, "Your kingdom come, your will be done, on earth as in heaven."),
        bible("micah", 6, 8, null, "You have been told, O mortal, what is good: do justice, love goodness, and walk humbly with your God."),
        ccc(2822, 2827, "The Father's will is that we be saved and that his will be done in us, as we pray in the Our Father."),
      ],
    },
    {
      id: "doubts",
      keywords: ["doubt", "doubts", "i have doubts", "i doubt", "unbelief", "help my unbelief", "struggling to believe", "i don't believe", "losing my faith", "crisis of faith", "doubting thomas"],
      reply: "Doubt does not make you my enemy. I invited Thomas to touch my wounds. Do not be unbelieving, but believe — and ask me to help your unbelief.",
      primary: bible("john", 20, 27, null, "Put your finger here and see my hands… and do not be unbelieving, but believe."),
      more: [
        bible("john", 20, 29, null, "Blessed are those who have not seen and have believed."),
        bible("mark", 9, 24, null, "I do believe, help my unbelief!"),
        ccc(157, 165, "Faith is certain, yet we often experience it as a path through darkness, and we may ask for help."),
      ],
    },
  ];

  const FALLBACK = {
    id: "fallback",
    reply: "I hear you. Ask, and it will be given to you. Tell me more, or ask me about prayer, mercy, or the hope I have prepared for you.",
    primary: bible("matthew", 7, 7, 8, "Ask, and it will be given to you; seek, and you will find."),
    more: [
      bible("john", 14, 6, null, "I am the way and the truth and the life."),
      bible("matthew", 28, 20, null, "I am with you always."),
      ccc(1, null, "God draws close to man and calls him to know and love him."),
      ccc(2560, null, "God thirsts that we may thirst for him."),
    ],
  };

  const SUGGESTIONS = [
    { q: "Why did you die on the cross?", label: "The cross" },
    { q: "What is the Eucharist?", label: "The Eucharist" },
    { q: "How do I pray?", label: "How to pray" },
    { q: "I am suffering. Why?", label: "Suffering" },
    { q: "Why do we honor Mary?", label: "Mary" },
    { q: "What is the Trinity?", label: "The Trinity" },
    { q: "Are you truly God?", label: "Who is Jesus" },
    { q: "Did you really rise from the dead?", label: "The Resurrection" },
    { q: "Why should I be baptized?", label: "Baptism" },
    { q: "What is Confirmation?", label: "Confirmation" },
    { q: "What is the Mass?", label: "The Mass" },
    { q: "Is the Eucharist really your Body?", label: "Real presence" },
    { q: "What is purgatory?", label: "Purgatory" },
    { q: "Should I pray to the saints?", label: "The saints" },
    { q: "Do I have a guardian angel?", label: "Guardian angels" },
    { q: "How do I pray the Rosary?", label: "The Rosary" },
    { q: "What is the Immaculate Conception?", label: "Immaculate Conception" },
    { q: "Who is the Pope?", label: "The Pope" },
    { q: "How am I saved?", label: "Salvation" },
    { q: "Why does God feel silent?", label: "When God is silent" },
    { q: "I am anxious and afraid.", label: "Fear and anxiety" },
    { q: "How do I forgive someone?", label: "Forgiving others" },
    { q: "What does Scripture say about marriage?", label: "Marriage" },
    { q: "I lost someone I love.", label: "Grief" },
    { q: "Teach me the Lord's Prayer.", label: "The Lord's Prayer" },
    { q: "Why do we fast in Lent?", label: "Lent and fasting" },
    { q: "Why did you come at Christmas?", label: "Christmas" },
    { q: "When will you come again?", label: "The Second Coming" },
    { q: "How do I know God's will?", label: "God's will" },
    { q: "I have doubts about my faith.", label: "Doubts" },
    { q: "What are the Ten Commandments?", label: "The Commandments" },
    { q: "Why do we have Scripture and Tradition?", label: "Scripture and Tradition" },
    { q: "What is Confession?", label: "Confession" },
    { q: "What is heaven?", label: "Heaven" },
  ];

  const ROTATE_KEY = "bible-with-the-lord.suggest-rotate";
  let rotateStart = 0;

  function pickSuggestions(n) {
    n = n || 5;
    var start = rotateStart;
    try {
      var stored = parseInt(sessionStorage.getItem(ROTATE_KEY) || String(rotateStart), 10);
      if (!isNaN(stored)) start = stored;
    } catch (e) {}
    var out = [];
    var len = SUGGESTIONS.length;
    for (var i = 0; i < n && i < len; i++) out.push(SUGGESTIONS[(start + i) % len]);
    rotateStart = (start + n) % len;
    try { sessionStorage.setItem(ROTATE_KEY, String(rotateStart)); } catch (e) {}
    return out;
  }

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9\s]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  var LIGHT_STOP = { a: 1, an: 1, the: 1, and: 1, or: 1, of: 1, to: 1, in: 1, on: 1, for: 1, is: 1, it: 1, do: 1, does: 1, did: 1, me: 1, my: 1, we: 1, us: 1, our: 1, be: 1, am: 1 };

  function tokens(s) {
    return normalize(s).split(" ").filter(function (w) { return w.length > 1 && !LIGHT_STOP[w]; });
  }

  function scoreEntry(query, entry) {
    const q = normalize(query);
    if (!q || !entry.keywords || !entry.keywords.length) return 0;
    const qTokens = tokens(q);
    let score = 0;
    let bestPhrase = 0;
    for (let i = 0; i < entry.keywords.length; i++) {
      const kw = normalize(entry.keywords[i]);
      if (!kw) continue;
      if (q === kw) {
        score += 14;
        bestPhrase = Math.max(bestPhrase, kw.length);
      } else if (q.indexOf(kw) !== -1) {
        const boost = 6 + Math.min(kw.length, 24) * 0.25;
        score += boost;
        bestPhrase = Math.max(bestPhrase, kw.length);
      } else if (kw.indexOf(q) !== -1 && q.length >= 5) {
        score += 3.5;
        bestPhrase = Math.max(bestPhrase, q.length);
      } else {
        const kwTokens = tokens(kw);
        if (!kwTokens.length) continue;
        let hit = 0;
        for (let w = 0; w < kwTokens.length; w++) {
          const tok = kwTokens[w];
          if (qTokens.indexOf(tok) !== -1) hit++;
          else if (tok.length >= 5 && q.indexOf(tok) !== -1) hit += 0.8;
        }
        if (hit && hit === kwTokens.length) score += 4.5;
        else if (hit) score += hit * 0.85;
      }
    }
    return score + bestPhrase * 0.01;
  }

  function isMoreProofQuery(question) {
    const q = normalize(question);
    if (!q) return false;
    return (
      /more proof/.test(q) ||
      /show me more/.test(q) ||
      /show more/.test(q) ||
      /where else does it say/.test(q) ||
      /where else is that/.test(q) ||
      /more sources/.test(q) ||
      /another verse/.test(q) ||
      /other verses/.test(q)
    );
  }

  function pack(entry, opts) {
    opts = opts || {};
    const primary = entry.primary ? [entry.primary] : entry.citations || [];
    const more = entry.more || [];
    return {
      id: entry.id,
      kind: opts.kind || "answer",
      reply: entry.reply,
      spoken: entry.reply,
      citations: primary,
      more: more,
      fallback: !!opts.fallback,
      proofs: opts.proofs || null,
    };
  }

  /**
   * Single swap point for generating a reply.
   * @param {string} question
   * @param {Array<{role?: string, id?: string, more?: Array, citations?: Array}>} [history]
   * @returns {{id: string, kind: string, reply: string, spoken: string, citations: Array, more: Array, fallback: boolean, proofs?: Array}}
   *
   * To use a real model later, replace the body of this function and keep
   * the same return shape. See the file header for a system-prompt idea.
   */
  function getReply(question, history) {
    history = history || [];
    if (isMoreProofQuery(question)) {
      var prev = null;
      for (var i = history.length - 1; i >= 0; i--) {
        var turn = history[i];
        if ((turn.role === "jesus" || turn.kind === "answer") && turn.more && turn.more.length) {
          prev = turn;
          break;
        }
      }
      if (prev && prev.more && prev.more.length) {
        return {
          id: "more-proof",
          kind: "more-proof",
          reply: "Here is more from Scripture and the Catechism.",
          spoken: "Here is more from Scripture and the Catechism.",
          citations: [],
          more: [],
          proofs: prev.more.slice(),
          fallback: false,
        };
      }
      return {
        id: "more-proof-empty",
        kind: "answer",
        reply: "I have already given you the first reason. Ask me another question about faith or Scripture.",
        spoken: "I have already given you the first reason. Ask me another question about faith or Scripture.",
        citations: [FALLBACK.primary],
        more: [],
        fallback: false,
      };
    }

    var best = null;
    var bestScore = 0;
    for (var e = 0; e < ENTRIES.length; e++) {
      var s = scoreEntry(question, ENTRIES[e]);
      if (s > bestScore) {
        bestScore = s;
        best = ENTRIES[e];
      }
    }
    if (!best || bestScore < 2) return pack(FALLBACK, { fallback: true });
    return pack(best);
  }

  function getGreeting() {
    return pack(GREETING, { kind: "greeting" });
  }

  function getFallback() {
    return pack(FALLBACK, { fallback: true });
  }

  AJ.CORPUS = ENTRIES;
  AJ.FALLBACK = FALLBACK;
  AJ.GREETING = GREETING;
  AJ.SUGGESTIONS = SUGGESTIONS;
  AJ.getReply = getReply;
  AJ.getGreeting = getGreeting;
  AJ.getFallback = getFallback;
  AJ.isMoreProofQuery = isMoreProofQuery;
  AJ.pickSuggestions = pickSuggestions;
  AJ.scoreEntry = scoreEntry;
})(window);
