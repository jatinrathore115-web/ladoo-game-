/* Ladoo Factory — game logic.
 * Exposes a factory so index.html can subclass it: window.LadooFactoryLogic(DCLogic, React)
 * Levels, drag-and-drop, the 10-ones transformation, audio and the narrator script all live here.
 */
window.LadooFactoryLogic = function (DCLogic, React) {
/* ---------- geometry (1672 x 941 stage) ---------- */
const TRAY = { x: 82, y: 226, w: 300, h: 442, pad: 20 };
const BOX = { x: 464, y: 250, w: 700, h: 342, pad: 44 };
const PLATE = { x: 1246, y: 232, w: 344 };
const AR = 0.897;                        // ladoo h/w
const SLOT = 118;                        // slot circle
const MAT_T = { x: 404, y: 216, w: 768, h: 264 };
const MAT_O = { x: 404, y: 504, w: 768, h: 212 };

const LEVELS = [
  { mode: "pack", n: 10, need: 1, mission: "MAKE 1 TEN", sub: "Pack 10 ones together", hint: 3,
    recapTitle: "YOU MADE A TEN!", tens: 1, ones: 0, eq: "10 ONES = 1 TEN", vo: "You packed ten ones together, so now we have one ten." },
  { mode: "pack", n: 13, need: 1, mission: "PACK THE ONES", sub: "Make a ten from these ones", hint: 2,
    recapTitle: "GREAT PACKING!", tens: 1, ones: 3, eq: "13 = 1 TEN + 3 ONES", vo: "Thirteen is one ten and three ones." },
  { mode: "pack", n: 24, need: 2, mission: "PACK THE ONES", sub: "How many tens can you make?", hint: 1,
    recapTitle: "TWO TENS!", tens: 2, ones: 4, eq: "24 = 2 TENS + 4 ONES", vo: "Twenty-four is two tens and four ones." },
  { mode: "build", target: 16, mission: "BUILD 16", sub: "Use tens and ones", hint: 1,
    recapTitle: "YOU BUILT 16!", tens: 1, ones: 6, eq: "16 = 1 TEN + 6 ONES", vo: "Sixteen is one ten and six ones." },
  { mode: "build", target: 32, mission: "BUILD 32", sub: "Use tens and ones", hint: 0,
    recapTitle: "YOU BUILT 32!", tens: 3, ones: 2, eq: "32 = 3 TENS + 2 ONES", vo: "Thirty-two is three tens and two ones." },
  { mode: "quiz", qTens: 4, qOnes: 7, answer: 47, options: [74, 47, 11], mission: "WHAT NUMBER IS THIS?", sub: "Count the tens and ones", hint: 0,
    recapTitle: "THAT'S 47!", tens: 4, ones: 7, eq: "47 = 4 TENS + 7 ONES", vo: "Four tens and seven ones make forty-seven." }
];

const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/* Narrator lines in Hindi, keyed by their English source line. */
const NUM_HI = { 13: "\u0924\u0947\u0930\u0939", 16: "\u0938\u094B\u0932\u0939", 24: "\u091A\u094C\u092C\u0940\u0938", 32: "\u092C\u0924\u094D\u0924\u0940\u0938", 47: "\u0938\u0948\u0902\u0924\u093E\u0932\u0940\u0938" };
const HI = {
  "Each loose ladoo is one.": "\u0939\u0930 \u0905\u0932\u0917 \u0932\u0921\u094D\u0921\u0942 \u090F\u0915 \u0939\u0948\u0964",
  "Pack the ones into the box.": "\u0907\u0928 \u090F\u0915-\u090F\u0915 \u0932\u0921\u094D\u0921\u0941\u0913\u0902 \u0915\u094B \u0921\u093F\u092C\u094D\u092C\u0947 \u092E\u0947\u0902 \u092D\u0930\u094B\u0964",
  "Pack ten ones to make a ten.": "\u0926\u0938 \u090F\u0915 \u092D\u0930\u0915\u0930 \u090F\u0915 \u0926\u0938 \u092C\u0928\u093E\u0913\u0964",
  "Nine ones. We need one more to make a ten.": "\u0928\u094C \u090F\u0915\u0964 \u090F\u0915 \u0926\u0938 \u092C\u0928\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u090F\u0915 \u0914\u0930 \u091A\u093E\u0939\u093F\u090F\u0964",
  "One more makes a ten.": "\u090F\u0915 \u0914\u0930, \u0924\u094B \u0926\u0938 \u092C\u0928 \u091C\u093E\u090F\u0917\u093E\u0964",
  "Ten ones!": "\u0926\u0938 \u090F\u0915!",
  "Ten ones make one ten.": "\u0926\u0938 \u090F\u0915 \u092E\u093F\u0932\u0915\u0930 \u090F\u0915 \u0926\u0938 \u092C\u0928\u0924\u0947 \u0939\u0948\u0902\u0964",
  "You packed ten ones together, so now we have one ten.": "\u0924\u0941\u092E\u0928\u0947 \u0926\u0938 \u090F\u0915 \u0938\u093E\u0925 \u092D\u0930\u0947, \u0907\u0938\u0932\u093F\u090F \u0905\u092C \u0939\u092E\u093E\u0930\u0947 \u092A\u093E\u0938 \u090F\u0915 \u0926\u0938 \u0939\u0948\u0964",
  "One more ten. Keep packing.": "\u090F\u0915 \u0914\u0930 \u0926\u0938 \u092C\u0928\u093E\u0913\u0964 \u092D\u0930\u0924\u0947 \u0930\u0939\u094B\u0964",
  "Put this one in the packing box.": "\u0907\u0938 \u090F\u0915 \u0915\u094B \u0921\u093F\u092C\u094D\u092C\u0947 \u092E\u0947\u0902 \u0930\u0916\u094B\u0964",
  "Thirteen is one ten and three ones.": "\u0924\u0947\u0930\u0939 \u092E\u0947\u0902 \u090F\u0915 \u0926\u0938 \u0914\u0930 \u0924\u0940\u0928 \u090F\u0915 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964",
  "Twenty-four is two tens and four ones.": "\u091A\u094C\u092C\u0940\u0938 \u092E\u0947\u0902 \u0926\u094B \u0926\u0938 \u0914\u0930 \u091A\u093E\u0930 \u090F\u0915 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964",
  "Sixteen is one ten and six ones.": "\u0938\u094B\u0932\u0939 \u092E\u0947\u0902 \u090F\u0915 \u0926\u0938 \u0914\u0930 \u091B\u0939 \u090F\u0915 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964",
  "Thirty-two is three tens and two ones.": "\u092C\u0924\u094D\u0924\u0940\u0938 \u092E\u0947\u0902 \u0924\u0940\u0928 \u0926\u0938 \u0914\u0930 \u0926\u094B \u090F\u0915 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964",
  "A full box is one ten. Put it on the tens shelf.": "\u092D\u0930\u093E \u0921\u093F\u092C\u094D\u092C\u093E \u090F\u0915 \u0926\u0938 \u0939\u0948\u0964 \u0907\u0938\u0947 \u0926\u0938 \u0935\u093E\u0932\u0940 \u091C\u0917\u0939 \u092A\u0930 \u0930\u0916\u094B\u0964",
  "A loose ladoo is one. Put it on the ones shelf.": "\u0905\u0932\u0917 \u0932\u0921\u094D\u0921\u0942 \u090F\u0915 \u0939\u0948\u0964 \u0907\u0938\u0947 \u090F\u0915 \u0935\u093E\u0932\u0940 \u091C\u0917\u0939 \u092A\u0930 \u0930\u0916\u094B\u0964",
  "How many tens and how many ones? What number did you make?": "\u0915\u093F\u0924\u0928\u0947 \u0926\u0938 \u0914\u0930 \u0915\u093F\u0924\u0928\u0947 \u090F\u0915? \u0924\u0941\u092E\u0928\u0947 \u0915\u094C\u0928 \u0938\u0940 \u0938\u0902\u0916\u094D\u092F\u093E \u092C\u0928\u093E\u0908?",
  "Remember, one ten contains ten ones.": "\u092F\u093E\u0926 \u0930\u0916\u094B, \u090F\u0915 \u0926\u0938 \u092E\u0947\u0902 \u0926\u0938 \u090F\u0915 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964",
  "Drag one Ten box into the Tens area.": "\u090F\u0915 \u0926\u0938 \u0935\u093E\u0932\u093E \u0921\u093F\u092C\u094D\u092C\u093E \u0926\u0938 \u0935\u093E\u0932\u0940 \u091C\u0917\u0939 \u092E\u0947\u0902 \u0916\u0940\u0902\u091A\u0915\u0930 \u0930\u0916\u094B\u0964",
  "Now drag a loose ladoo into the Ones area. Each ladoo is one.": "\u0905\u092C \u090F\u0915 \u0932\u0921\u094D\u0921\u0942 \u0915\u094B \u090F\u0915 \u0935\u093E\u0932\u0940 \u091C\u0917\u0939 \u092E\u0947\u0902 \u0916\u0940\u0902\u091A\u0915\u0930 \u0930\u0916\u094B\u0964 \u0939\u0930 \u0932\u0921\u094D\u0921\u0942 \u090F\u0915 \u0939\u0948\u0964",
  "Use the exact number of Tens and Ones to match the target. Then tap Start Game.": "\u0932\u0915\u094D\u0937\u094D\u092F \u092C\u0928\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0938\u0939\u0940 \u0938\u0902\u0916\u094D\u092F\u093E \u092E\u0947\u0902 \u0926\u0938 \u0914\u0930 \u090F\u0915 \u0930\u0916\u094B\u0964 \u092B\u093F\u0930 \u0938\u094D\u091F\u093E\u0930\u094D\u091F \u0917\u0947\u092E \u0926\u092C\u093E\u0913\u0964",
  "Four tens and seven ones make forty-seven.": "\u091A\u093E\u0930 \u0926\u0938 \u0914\u0930 \u0938\u093E\u0924 \u090F\u0915 \u092E\u093F\u0932\u0915\u0930 \u0938\u0948\u0902\u0924\u093E\u0932\u0940\u0938 \u092C\u0928\u0924\u0947 \u0939\u0948\u0902\u0964",
  "One ten is a group of ten ones. Well done!": "\u090F\u0915 \u0926\u0938, \u0926\u0938 \u090F\u0915 \u0915\u093E \u0938\u092E\u0942\u0939 \u0939\u0948\u0964 \u092C\u0939\u0941\u0924 \u092C\u0922\u093F\u092F\u093E!"
};

class Component extends DCLogic {
  state = {
    screen: "cover", flipping: false, level: 1,
    ones: [], inBox: 0, tens: 0, phase: "idle", locked: false,
    lidOn: false, lidClosed: false, sealed: false, fly: null, spark: 0,
    bTens: 0, bOnes: 0, quizPick: null, reveal: false,
    eq: null, teach: null, caption: null, tut: 0,
    hand: false, recap: false, confirmHome: false, muted: false, glowAll: false, nine: false, confetti: null,
    tutorialStep: 0, preTutorialDone: false
  };
  timers = [];

  /* ---------- lifecycle ---------- */
  componentDidMount() {
    this.onResize = () => this.fit();
    window.addEventListener("resize", this.onResize);
    this.onWinMove = (e) => this.matMove(e);
    this.onWinUp = (e) => this.matUp(e);
    window.addEventListener("pointermove", this.onWinMove);
    window.addEventListener("pointerup", this.onWinUp);
    this.idle = setInterval(() => this.checkIdle(), 800);
    window.__ladooFactory = this;
    const ss = window.speechSynthesis;
    if (ss) {
      this.voices = ss.getVoices() || [];
      ss.onvoiceschanged = () => { this.voices = ss.getVoices() || []; };
    }
    this.fit();
  }
  componentWillUnmount() {
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onWinMove);
    window.removeEventListener("pointerup", this.onWinUp);
    clearInterval(this.idle);
    this.stopMusic();
    this.timers.forEach(clearTimeout);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }
  later(ms, fn) { const t = setTimeout(fn, ms); this.timers.push(t); return t; }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }

  fit() {
    if (!this.stage) return;
    const p = this.stage.parentElement;
    const w = p ? p.clientWidth : window.innerWidth, h = p ? p.clientHeight : window.innerHeight;
    this.scale = Math.min(w / 1672, h / 941);
    this.stage.style.transform = "translate(-50%,-50%) scale(" + this.scale + ")";
  }

  cfg() { return LEVELS[this.state.level - 1]; }
  hintLevel() { return this.props.tutorial === false ? 0 : this.cfg().hint; }

  /* ---------- audio ---------- */
  ensureAudio() {
    if (this.ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ac.destination);
      this.musicGain = this.ac.createGain();
      this.musicGain.gain.value = this.mutedNow() ? 0 : 1;
      this.musicGain.connect(this.master);
    }
  }
  mutedNow() { return this.state.muted || this.props.soundOn === false; }
  musicNote(f, dur, gain, when, type) {
    if (!this.ac || !this.musicGain) return;
    const o = this.ac.createOscillator(), gn = this.ac.createGain();
    o.type = type || "triangle";
    o.frequency.setValueAtTime(f, when);
    gn.gain.setValueAtTime(0.0001, when);
    gn.gain.linearRampToValueAtTime(gain, when + 0.025);
    gn.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(gn); gn.connect(this.musicGain); o.start(when); o.stop(when + dur + 0.04);
  }
  scheduleMusic() {
    if (!this.ac || this.musicNext == null) return;
    const melody = [523, 659, 784, null, 659, 784, 880, null, 784, 659, 587, null, 659, 587, 523, null];
    const bass = [131, 175, 147, 196];
    const beat = 0.28; // about 107 BPM: lively, without rushing the instructions
    while (this.musicNext < this.ac.currentTime + 0.9) {
      const step = this.musicStep % melody.length;
      const note = melody[step];
      if (note) this.musicNote(note, beat * 0.72, 0.022, this.musicNext, "triangle");
      if (step % 4 === 0) this.musicNote(bass[(step / 4) % bass.length], beat * 2.5, 0.012, this.musicNext, "sine");
      this.musicStep++;
      this.musicNext += beat;
    }
  }
  startMusic() {
    if (!this.ac || this.musicTimer) return;
    this.musicStep = 0;
    this.musicNext = this.ac.currentTime + 0.08;
    if (this.musicGain) this.musicGain.gain.setValueAtTime(this.mutedNow() ? 0 : 1, this.ac.currentTime);
    this.scheduleMusic();
    this.musicTimer = setInterval(() => this.scheduleMusic(), 250);
  }
  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.musicNext = null;
    if (this.musicGain && this.ac) {
      this.musicGain.gain.cancelScheduledValues(this.ac.currentTime);
      this.musicGain.gain.setValueAtTime(0, this.ac.currentTime);
    }
  }
  tone(f, f2, dur, type, g, delay) {
    if (!this.ac || this.mutedNow()) return;
    const t = this.ac.currentTime + (delay || 0);
    const o = this.ac.createOscillator(), gn = this.ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g, t + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, g, f) {
    if (!this.ac || this.mutedNow()) return;
    const ac = this.ac, t = ac.currentTime;
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ac.createBufferSource(); s.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q = 0.9; bp.frequency.value = f || 800;
    const gn = ac.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g, t + dur * 0.3);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(gn); gn.connect(this.master); s.start(t);
  }
  sfx(name, i) {
    const r = 0.97 + Math.random() * 0.06;
    switch (name) {
      case "click": this.tone(520, 760, 0.09, "triangle", 0.2); break;
      case "pickup": this.tone(660 * r, 880, 0.06, "sine", 0.09); break;
      case "pop": this.tone(300 * r, 520 * r, 0.12, "sine", 0.24); this.tone(440 + (i || 0) * 42, 0, 0.09, "triangle", 0.08, 0.02); break;
      case "tenth": this.tone(330, 660, 0.2, "sine", 0.3); this.tone(990, 0, 0.16, "triangle", 0.14, 0.04); break;
      case "boop": this.tone(300, 220, 0.16, "sine", 0.12); break;
      case "anticip": this.tone(560, 700, 0.3, "sine", 0.1); this.tone(700, 840, 0.3, "sine", 0.07, 0.14); break;
      case "wrap": this.noise(0.4, 0.1, 1200); this.tone(520, 900, 0.3, "triangle", 0.08); break;
      case "clunk": this.tone(180, 90, 0.22, "triangle", 0.26); this.noise(0.14, 0.08, 420); break;
      case "chime": [880, 1108, 1320].forEach((f, k) => this.tone(f, 0, 0.24, "triangle", 0.18, k * 0.09)); break;
      case "shelf": this.tone(240, 180, 0.16, "sine", 0.14); break;
      case "level": [660, 880, 1108, 1320].forEach((f, k) => this.tone(f, 0, 0.26, "triangle", 0.18, k * 0.11)); break;
      case "confetti":
      case "celebration":
        this.noise(0.22, 0.12, 1450);
        [523, 659, 784, 1046].forEach((f, k) => this.tone(f, f * 1.08, 0.2, "triangle", 0.14, k * 0.055));
        break;
      case "all": [523, 659, 784, 1046, 1318].forEach((f, k) => this.tone(f, 0, 0.3, "triangle", 0.2, k * 0.13)); break;
    }
  }

  /* ---------- voice-over ---------- */
  hindi() { return this.props.language === "Hindi"; }
  tr(text) {
    if (!this.hindi()) return text;
    if (HI[text]) return HI[text];
    let m = /^Build (\d+) using tens and ones\.$/.exec(text);
    if (m) return "\u0926\u0938 \u0914\u0930 \u090F\u0915 \u0938\u0947 " + (NUM_HI[m[1]] || m[1]) + " \u092C\u0928\u093E\u0913\u0964";
    m = /^That is more than (\d+)\./.exec(text);
    if (m) return "\u092F\u0939 " + (NUM_HI[m[1]] || m[1]) + " \u0938\u0947 \u095B\u094D\u092F\u093E\u0926\u093E \u0939\u0948\u0964 \u0935\u093E\u092A\u0938 \u0932\u0947\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0921\u093F\u092C\u094D\u092C\u0947 \u092F\u093E \u0932\u0921\u094D\u0921\u0942 \u092A\u0930 \u091F\u0948\u092A \u0915\u0930\u094B\u0964";
    return text;
  }
  say(text, hold) {
    const line = this.tr(text);
    this.lastVO = text;
    this.setState({ caption: line });
    if (this.capT) clearTimeout(this.capT);
    this.capT = setTimeout(() => this.setState({ caption: null }), hold || Math.max(2400, line.length * 90));
    this.speak(line);
  }
  speak(text) {
    const ss = window.speechSynthesis;
    if (!ss || this.mutedNow() || this.props.voiceOn === false) return;
    try {
      ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const hi = this.hindi();
      u.rate = hi ? 0.82 : 0.86; u.pitch = 1.05; u.lang = hi ? "hi-IN" : "en-IN";
      const vs = (ss.getVoices() || []).length ? ss.getVoices() : (this.voices || []);
      const v = hi
        ? (vs.find(x => /^hi/i.test(x.lang)) || vs.find(x => /en-IN/i.test(x.lang)))
        : (vs.find(x => /en-IN/i.test(x.lang)) || vs.find(x => /en-GB/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang)));
      if (v) u.voice = v;
      ss.speak(u);
    } catch (e) {}
  }
  onReplay = () => { this.sfx("click"); if (this.lastVO) this.say(this.lastVO); };
  onMute = () => {
    const m = !this.state.muted;
    this.setState({ muted: m });
    if (this.musicGain && this.ac) this.musicGain.gain.setValueAtTime(m || this.props.soundOn === false ? 0 : 1, this.ac.currentTime);
    if (m && window.speechSynthesis) window.speechSynthesis.cancel();
    if (!m) this.sfx("click");
  };

  /* ---------- geometry helpers ---------- */
  trayGrid(n) {
    const cols = n <= 12 ? 3 : 4, rows = Math.ceil(n / cols);
    const iw = TRAY.w - TRAY.pad * 2, ih = TRAY.h - TRAY.pad * 2;
    const cw = iw / cols, ch = ih / rows;
    return { n, cols, cw, ch, size: Math.min(cw, ch / AR) * 0.8 };
  }
  trayLayout(g) {
    this.trayLayouts = this.trayLayouts || {};
    if (this.trayLayouts[g.n]) return this.trayLayouts[g.n];

    // Begin with seeded random positions, then gently separate nearby pairs.
    // The result is an organic blue-noise scatter: no rows, no overlap, and
    // the same stable arrangement whenever a level is replayed.
    let seed = (g.n * 2654435761) >>> 0;
    const random = () => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const h = g.size * AR, clearance = g.size + 5;
    const minX = TRAY.x + TRAY.pad + g.size / 2;
    const maxX = TRAY.x + TRAY.w - TRAY.pad - g.size / 2;
    const minY = TRAY.y + TRAY.pad + h / 2;
    const maxY = TRAY.y + TRAY.h - TRAY.pad - h / 2;
    const points = Array.from({ length: g.n }, () => ({
      x: minX + random() * (maxX - minX),
      y: minY + random() * (maxY - minY)
    }));

    for (let pass = 0; pass < 3000; pass++) {
      for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
        let dx = points[j].x - points[i].x, dy = points[j].y - points[i].y;
        let distance = Math.hypot(dx, dy);
        if (distance >= clearance) continue;
        if (distance < 0.001) { dx = random() - 0.5; dy = random() - 0.5; distance = Math.hypot(dx, dy); }
        const push = (clearance - distance) * 0.505;
        const ux = dx / distance, uy = dy / distance;
        points[i].x -= ux * push; points[i].y -= uy * push;
        points[j].x += ux * push; points[j].y += uy * push;
      }
      points.forEach(p => {
        p.x = Math.max(minX, Math.min(maxX, p.x));
        p.y = Math.max(minY, Math.min(maxY, p.y));
      });
    }
    return (this.trayLayouts[g.n] = points.map(p => ({ x: p.x - g.size / 2, y: p.y - h / 2 })));
  }
  trayPos(slot, g) {
    return this.trayLayout(g)[slot];
  }
  slotRect(i) {
    const c = i % 5, r = Math.floor(i / 5);
    const iw = BOX.w - BOX.pad * 2, ih = BOX.h - BOX.pad * 2;
    const cw = iw / 5, ch = ih / 2;
    return { cx: BOX.pad + cw * (c + 0.5), cy: BOX.pad + ch * (r + 0.5) };
  }
  slotPos(i, size) { const s = this.slotRect(i); return { x: BOX.x + s.cx - size / 2, y: BOX.y + s.cy - size * AR / 2 }; }
  plateSlot(i, total) {
    const cx = PLATE.x + PLATE.w / 2, cy = PLATE.y + PLATE.w * 0.47;
    if (total <= 1) return { x: cx - 108, y: cy - 108, size: 216 };
    if (total <= 2) {
      const size = 132, gap = 10;
      const groupWidth = size * 2 + gap;
      return { x: cx - groupWidth / 2 + i * (size + gap), y: cy - size / 2, size };
    }
    const s = 132, c = i % 2, r = Math.floor(i / 2);
    return { x: cx - s/2 + c * s - 4 + c * 8, y: cy - s + r * s - 2 + r * 6, size: s };
  }
  matTenPos(i) {
    const s = 152, gap = 12;
    return { x: MAT_T.x + 34 + i * (s + gap), y: MAT_T.y + (MAT_T.h - s) / 2 + 6, size: s };
  }
  matOnePos(i) {
    const s = 76, per = 10;
    const c = i % per, r = Math.floor(i / per);
    return { x: MAT_O.x + 40 + c * (s - 4), y: MAT_O.y + 44 + r * 62, size: s };
  }

  /* ---------- flow ---------- */
  onStart = () => {
    if (this.state.flipping || this.state.screen !== "cover") return;
    this.ensureAudio();
    if (this.ac && this.ac.state === "suspended") this.ac.resume();
    this.startMusic();
    const ss = window.speechSynthesis;
    if (ss) {
      this.voices = ss.getVoices() || [];
      try { const p = new SpeechSynthesisUtterance(" "); p.volume = 0; ss.speak(p); } catch (e) {}
    }
    this.sfx("click");
    this.setState({ flipping: true });
    this.later(140, () => this.noise(0.5, 0.14, 700));
    const showTutorial = this.props.tutorial !== false;
    this.later(760, () => this.setState({ screen: showTutorial ? "tutorial" : "game" }));
    this.later(1010, () => {
      if (showTutorial) this.setState({ flipping: false, tutorialStep: 1 }, () => this.say(this.tutorialVoice(1), 4200));
      else { this.setState({ flipping: false }); this.loadLevel(1); }
    });
  };

  tutorialVoice(step) {
    if (step === 1) return "Drag one Ten box into the Tens area.";
    if (step === 2) return "Now drag a loose ladoo into the Ones area. Each ladoo is one.";
    return "Use the exact number of Tens and Ones to match the target. Then tap Start Game.";
  }

  onTutorialNext = () => {
    this.sfx("click");
    if (this.state.tutorialStep < 3) {
      const next = this.state.tutorialStep + 1;
      this.setState({ tutorialStep: next }, () => this.say(this.tutorialVoice(next), 5200));
      return;
    }
    this.setState({ screen: "game", tutorialStep: 0, preTutorialDone: true }, () => this.loadLevel(1));
  };

  loadLevel(lv) {
    this.clearTimers();
    const cfg = LEVELS[lv - 1];
    const ones = [];
    if (cfg.mode === "pack") for (let i = 0; i < cfg.n; i++) ones.push({ id: lv + "_" + i, slot: i, st: "tray", bs: null });
    this.setState({
      level: lv, ones, inBox: 0, tens: 0, phase: "idle", locked: false,
      lidOn: false, lidClosed: false, sealed: false, fly: null, glowAll: false, nine: false,
      bTens: 0, bOnes: 0, quizPick: null, reveal: false,
      eq: null, teach: null, recap: false, hand: false, tut: 0, confetti: null
    });
    this.act();
    if (lv === 1 && this.props.tutorial !== false && !this.state.preTutorialDone) this.runTutorial();
    else if (cfg.mode === "pack") this.later(500, () => this.say(lv === 2 ? "Pack the ones into the box." : "Pack ten ones to make a ten."));
    else if (cfg.mode === "build") this.later(500, () => this.say("Build " + cfg.target + " using tens and ones."));
    else this.later(600, () => this.say("How many tens and how many ones? What number did you make?"));
  }

  runTutorial() {
    this.setState({ locked: true, tut: 1 });
    this.later(400, () => this.say("Each loose ladoo is one."));
    this.later(2600, () => { this.setState({ tut: 2 }); this.say("Pack the ones into the box."); });
    this.later(4600, () => { this.setState({ tut: 0, locked: false, hand: true }); this.act(true); });
  }

  act(keepHand) { this.lastAct = Date.now(); if (!keepHand && this.state.hand) this.setState({ hand: false }); }
  checkIdle() {
    const s = this.state;
    if (s.screen !== "game" || s.locked || s.recap || s.confirmHome || s.hand) return;
    const wait = this.hintLevel() >= 2 ? 5000 : this.hintLevel() === 1 ? 9000 : 14000;
    if (this.cfg().mode === "pack" && Date.now() - (this.lastAct || 0) > wait) {
      this.setState({ hand: true });
      if (s.inBox === 9 && this.hintLevel() >= 1) this.say("One more makes a ten.");
    }
  }

  /* ---------- pack drag ---------- */
  onDown = (e, l) => {
    const s = this.state;
    if (s.locked || s.recap || l.st !== "tray") return;
    e.preventDefault();
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const g = this.trayGrid(this.cfg().n);
    this.drag = { l, el, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, base: this.trayPos(l.slot, g), size: g.size };
    el.style.transition = "none";
    el.style.zIndex = "70";
    el.style.transform = "translate(0px,0px) scale(1.12) rotate(2deg)";
    el.style.filter = "drop-shadow(0 16px 14px rgba(120,70,10,.34))";
    this.sfx("pickup");
    this.act();
  };
  onMove = (e) => {
    const d = this.drag; if (!d) return;
    const sc = this.scale || 1;
    d.dx = (e.clientX - d.sx) / sc; d.dy = (e.clientY - d.sy) / sc;
    d.el.style.transform = "translate(" + d.dx + "px," + d.dy + "px) scale(1.12) rotate(2deg)";
    const over = this.overBox(d, 40);
    if (over !== this.state.overBox) this.setState({ overBox: over });
  };
  overBox(d, pad) {
    const cx = d.base.x + d.size / 2 + d.dx, cy = d.base.y + d.size * AR / 2 + d.dy;
    return cx > BOX.x - pad && cx < BOX.x + BOX.w + pad && cy > BOX.y - pad && cy < BOX.y + BOX.h + pad;
  }
  onUp = () => {
    const d = this.drag; if (!d) return;
    this.drag = null;
    const assist = 20 + (this.props.dropAssist == null ? 40 : this.props.dropAssist);
    const el = d.el;
    this.setState({ overBox: false });
    if (this.overBox(d, assist) && this.state.inBox < 10) {
      const idx = this.state.inBox;
      const p = this.slotPos(idx, 104);
      el.style.transition = "transform 260ms cubic-bezier(.34,1.35,.64,1)";
      el.style.transform = "translate(" + (p.x - d.base.x) + "px," + (p.y - d.base.y) + "px) scale(" + (104 / d.size) + ")";
      this.sfx("pop", idx);
      this.later(270, () => {
        el.style.transition = ""; el.style.transform = ""; el.style.zIndex = ""; el.style.filter = "";
        const ones = this.state.ones.map(x => x.id === d.l.id ? Object.assign({}, x, { st: "box", bs: idx }) : x);
        const n = idx + 1;
        this.setState({ ones, inBox: n });
        this.act();
        if (n === 9) this.nineMoment();
        else if (n === 10) this.tenSequence();
      });
    } else {
      el.style.transition = "transform 320ms cubic-bezier(.4,0,.3,1)";
      el.style.transform = "translate(0,0) scale(1) rotate(0)";
      this.sfx("boop");
      if (this.hintLevel() >= 2) this.say("Put this one in the packing box.", 1800);
      this.setState({ nudgeBox: Date.now() });
      this.later(340, () => { el.style.transition = ""; el.style.zIndex = ""; el.style.filter = ""; });
    }
  };

  nineMoment() {
    this.setState({ nine: true, eq: { kind: "nine" } });
    this.sfx("anticip");
    if (this.hintLevel() >= 1) this.say("Nine ones. We need one more to make a ten.");
    this.later(2600, () => { if (this.state.inBox === 9) this.setState({ eq: null }); });
  }

  tenSequence() {
    this.setState({ locked: true, hand: false, nine: false, glowAll: true, eq: { kind: "tenOnes" } });
    this.sfx("tenth");
    this.later(120, () => this.say("Ten ones!"));
    this.later(1500, () => { this.setState({ lidOn: true }); this.sfx("wrap"); });
    this.later(2250, () => this.sfx("clunk"));
    this.later(2400, () => {
      this.setState({ sealed: true, glowAll: false, eq: { kind: "oneTen" } });
      this.sfx("chime");
      this.say("Ten ones make one ten.");
    });
    this.later(3500, () => this.setState({ eq: { kind: "equation" } }));
    this.later(4100, () => {
      const t = this.plateSlot(this.state.tens, this.cfg().need);
      this.setState({ fly: { from: true, to: t } });
      this.sfx("shelf");
    });
    this.later(4200, () => this.setState({ fly: { to: this.plateSlot(this.state.tens, this.cfg().need), moving: true } }));
    this.later(5100, () => {
      const ones = this.state.ones.map(x => x.st === "box" ? Object.assign({}, x, { st: "packed" }) : x);
      this.setState({ ones, tens: this.state.tens + 1, inBox: 0, lidOn: false, lidClosed: false, sealed: false, fly: null, spark: Date.now() });
    });
    this.later(5700, () => {
      this.setState({ eq: null });
      const cfg = this.cfg();
      if (this.state.tens >= cfg.need) this.finishLevel();
      else { this.setState({ locked: false }); this.say("One more ten. Keep packing."); this.act(); }
    });
  }

  /* ---------- build / quiz mat ---------- */
  onSupplyDown = (e, kind) => {
    if (this.state.locked || this.state.recap || (this.state.ghost && this.state.ghost.rejected)) return;
    e.preventDefault();
    const sc = this.scale || 1, st = this.stage.getBoundingClientRect();
    const source = e.currentTarget.getBoundingClientRect();
    this.matDrag = {
      kind,
      x: (e.clientX - st.left) / sc,
      y: (e.clientY - st.top) / sc,
      originX: (source.left + source.width / 2 - st.left) / sc,
      originY: (source.top + source.height / 2 - st.top) / sc
    };
    this.sfx("pickup");
    this.setState({ ghost: Object.assign({}, this.matDrag) });
    this.act();
  };
  matMove(e) {
    if (!this.matDrag || !this.stage) return;
    const sc = this.scale || 1, st = this.stage.getBoundingClientRect();
    this.matDrag.x = (e.clientX - st.left) / sc;
    this.matDrag.y = (e.clientY - st.top) / sc;
    this.setState({ ghost: Object.assign({}, this.matDrag) });
  }
  inRect(r, x, y, pad) { return x > r.x - (pad || 0) && x < r.x + r.w + (pad || 0) && y > r.y - (pad || 0) && y < r.y + r.h + (pad || 0); }
  rejectSupply(d) {
    const id = Date.now();
    this.sfx("boop");
    this.setState({ ghost: Object.assign({}, d, {
      rejected: true,
      rejectId: id,
      returnX: d.originX - d.x,
      returnY: d.originY - d.y
    }) });
    this.later(620, () => {
      if (this.state.ghost && this.state.ghost.rejectId === id) this.setState({ ghost: null });
    });
  }
  matUp() {
    const d = this.matDrag; if (!d) return;
    this.matDrag = null;
    const s = this.state, cfg = this.cfg();
    const requiredTens = Math.floor(cfg.target / 10), requiredOnes = cfg.target % 10;
    const overTens = d.kind === "ten" && this.inRect(MAT_T, d.x, d.y, 30);
    const overOnes = d.kind === "one" && this.inRect(MAT_O, d.x, d.y, 30);

    if ((overTens && s.bTens >= requiredTens) || (overOnes && s.bOnes >= requiredOnes)) {
      this.rejectSupply(d);
    } else if (overTens) {
      this.setState({ ghost: null });
      this.sfx("pop", s.bTens); this.setState({ bTens: s.bTens + 1 }, () => this.checkBuild());
    } else if (overOnes) {
      this.setState({ ghost: null });
      this.sfx("pop", s.bOnes); this.setState({ bOnes: s.bOnes + 1 }, () => this.checkBuild());
    } else if (d.kind === "ten" && this.inRect(MAT_O, d.x, d.y, 20)) {
      this.setState({ ghost: null });
      this.sfx("boop"); this.say("A full box is one ten. Put it on the tens shelf.", 2400);
    } else if (d.kind === "one" && this.inRect(MAT_T, d.x, d.y, 20)) {
      this.setState({ ghost: null });
      this.sfx("boop"); this.say("A loose ladoo is one. Put it on the ones shelf.", 2400);
    } else {
      this.setState({ ghost: null });
      this.sfx("boop");
    }
  }
  removeItem = (kind, i) => {
    if (this.state.locked || this.state.recap) return;
    this.sfx("boop");
    if (kind === "ten") this.setState({ bTens: Math.max(0, this.state.bTens - 1) }, () => this.checkBuild());
    else this.setState({ bOnes: Math.max(0, this.state.bOnes - 1) }, () => this.checkBuild());
    this.act();
  };
  checkBuild() {
    const s = this.state, cfg = this.cfg();
    if (cfg.mode !== "build") return;
    if (s.bOnes >= 10) {
      this.setState({ locked: true, eq: { kind: "tenOnes" } });
      this.sfx("tenth");
      this.say("Ten ones make one ten.");
      this.later(1400, () => { this.sfx("wrap"); this.setState({ eq: { kind: "equation" } }); });
      this.later(2400, () => {
        this.sfx("chime");
        this.setState({ bOnes: this.state.bOnes - 10, bTens: Math.min(4, this.state.bTens + 1), eq: null, locked: false }, () => this.checkBuild());
      });
      return;
    }
    const v = s.bTens * 10 + s.bOnes;
    if (v === cfg.target) { this.later(500, () => this.finishLevel()); return; }
    if (v > cfg.target) this.say("That is more than " + cfg.target + ". Tap a box or a ladoo to take it back.", 2600);
  }

  onPick = (n) => {
    const cfg = this.cfg();
    if (this.state.locked || this.state.recap) return;
    this.sfx("click");
    if (n === cfg.answer) { this.setState({ quizPick: n }); this.later(300, () => this.finishLevel()); return; }
    this.setState({ quizPick: n, locked: true, reveal: true });
    this.sfx("boop");
    this.say("Remember, one ten contains ten ones.");
    this.later(3200, () => this.setState({ reveal: false, locked: false, quizPick: null }));
  };

  /* ---------- level end ---------- */
  playWinningSound() {
    if (this.mutedNow()) return;
    if (!this.winAudio) this.winAudio = new Audio("sound/winning%20sound.mp3");
    try { this.winAudio.currentTime = 0; this.winAudio.play().catch(() => {}); } catch (e) {}
  }
  launchConfetti() {
    const burst = Date.now();
    this.setState({ confetti: burst });
    this.playWinningSound();
    this.later(2300, () => { if (this.state.confetti === burst) this.setState({ confetti: null }); });
  }

  finishLevel() {
    const cfg = this.cfg();
    this.setState({ locked: true, recap: true, eq: null, hand: false });
    this.launchConfetti();
    this.sfx("level");
    this.later(300, () => this.say(cfg.vo));
  }
  onNext = () => {
    this.sfx("click");
    if (this.state.level >= LEVELS.length) { this.sfx("all"); this.setState({ recap: false, screen: "done" }); this.later(400, () => this.say("One ten is a group of ten ones. Well done!")); return; }
    this.setState({ recap: false });
    this.later(220, () => this.loadLevel(this.state.level + 1));
  };
  onHome = () => {
    this.sfx("click");
    if (this.state.tens > 0 || this.state.inBox > 0 || this.state.bTens > 0 || this.state.bOnes > 0) this.setState({ confirmHome: true });
    else this.goHome();
  };
  onStay = () => { this.sfx("click"); this.setState({ confirmHome: false }); };
  onGoHome = () => { this.sfx("click"); this.goHome(); };
  goHome() {
    this.clearTimers();
    this.stopMusic();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    this.setState({ screen: "cover", confirmHome: false, recap: false, caption: null, eq: null, ones: [], tens: 0, inBox: 0, bTens: 0, bOnes: 0, locked: false, confetti: null, tutorialStep: 0, preTutorialDone: false });
  }
  onPlayAgain = () => { this.sfx("click"); this.setState({ screen: "game" }); this.loadLevel(1); };

  /* ---------- sprite rendering ---------- */
  el(tag, props, kids) { return React.createElement(tag, props, kids); }
  ladooImg(size, extra) {
    const w = typeof size === "number" ? size + "px" : size;
    return this.el("img", { src: "assets/ladoo.png", alt: "", draggable: false, style: Object.assign({ width: w, height: "auto", display: "block" }, extra || {}) });
  }
  boxSprite(size, label, sub, key, style) {
    return this.el("div", { key: key, style: Object.assign({ position: "absolute", width: size + "px" }, style || {}) }, [
      this.el("img", { key: "i", src: "assets/box.png", alt: "one ten", draggable: false, style: { width: "100%", height: "auto", display: "block", filter: "drop-shadow(0 10px 12px rgba(140,90,20,.3))" } }),
      label ? this.el("div", {
        key: "l",
        style: {
          position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", textAlign: "center", width: "72%"
        }
      }, [
        this.el("div", { key: "a", style: { fontSize: Math.round(size * 0.28) + "px", fontWeight: 800, color: "#ee3d6b", lineHeight: 1, letterSpacing: "1px" } }, "10")
      ]) : null
    ]);
  }

  preTutorialPanel() {
    const step = this.state.tutorialStep;
    if (this.state.screen !== "tutorial" || this.state.flipping || !step) return null;
    const isTen = step === 1, isOne = step === 2;
    const title = isTen ? "DRAG A TEN" : isOne ? "DRAG A ONE" : "COMPLETE THE TARGET";
    const message = isTen
      ? "Move one Ten box into the TENS area."
      : isOne
        ? "Move loose ladoos into the ONES area."
        : "Match the target using the exact number of Tens and Ones.";
    const demo = [];
    if (isTen || isOne) {
      const itemSize = isTen ? 142 : 92;
      const startX = 120, startY = isTen ? 145 : 175, dx = 510, dy = isTen ? 18 : -12;
      demo.push(this.el("div", { key: "supply-label", style: { position: "absolute", left: "80px", top: "78px", width: "230px", textAlign: "center", fontSize: "25px", fontWeight: 800, color: "#8a6330", letterSpacing: "1.5px" } }, "SUPPLY"));
      demo.push(this.el("div", { key: "area", style: { position: "absolute", left: "520px", top: "82px", width: "360px", height: "260px", borderRadius: "30px", border: "6px dashed #d8b56d", background: "rgba(255,244,220,.68)" } },
        this.el("div", { style: { position: "absolute", left: "22px", top: "18px", fontSize: "28px", fontWeight: 800, color: "#8a6330" } }, isTen ? "TENS" : "ONES")));
      demo.push(this.el("img", { key: "item", src: isTen ? "assets/box.png" : "assets/ladoo.png", alt: "", draggable: false, style: {
        position: "absolute", left: startX + "px", top: startY + "px", width: itemSize + "px", zIndex: 3,
        "--demo-x": dx + "px", "--demo-y": dy + "px", animation: "tutorialItemDrag 2.7s ease-in-out infinite",
        filter: "drop-shadow(0 8px 9px rgba(120,70,10,.25))"
      } }));
      demo.push(this.el("img", { key: "hand", src: "assets/handNudge.webp", alt: "Drag here", draggable: false, style: {
        position: "absolute", left: (startX + itemSize * 0.56) + "px", top: (startY + itemSize * 0.46) + "px", width: "94px", zIndex: 5,
        "--demo-x": dx + "px", "--demo-y": dy + "px", animation: "tutorialHandDrag 2.7s ease-in-out infinite",
        filter: "drop-shadow(0 7px 7px rgba(90,52,16,.24))"
      } }));
    } else {
      demo.push(this.el("div", { key: "target", style: { position: "absolute", left: "80px", top: "72px", width: "820px", height: "260px", borderRadius: "34px", background: "linear-gradient(180deg,#fff8e6,#f7e4b7)", border: "5px solid #e6c68d", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" } }, [
        this.el("div", { key: "t", style: { fontSize: "36px", fontWeight: 800, color: "#5a3410" } }, "BUILD 16"),
        this.el("div", { key: "e", style: { display: "flex", alignItems: "center", gap: "18px", marginTop: "14px", fontSize: "35px", fontWeight: 800, color: "#5a3410" } }, [
          this.el("img", { key: "b", src: "assets/box.png", alt: "one ten", style: { width: "104px" } }),
          this.el("span", { key: "p" }, "+"),
          this.el("div", { key: "ones", style: { display: "flex", gap: "4px" } }, Array.from({ length: 6 }, (_, i) => this.el("img", { key: i, src: "assets/ladoo.png", alt: "one", style: { width: "48px" } })))
        ]),
        this.el("div", { key: "x", style: { fontSize: "25px", fontWeight: 700, color: "#8a6330", marginTop: "8px" } }, "1 TEN + 6 ONES = 16")
      ]));
    }
    return this.el("div", { style: { position: "absolute", inset: 0, zIndex: 100, background: "rgba(90,52,16,.3)", display: "grid", placeItems: "center" } },
      this.el("div", { style: { position: "relative", width: "1040px", padding: "28px 30px 32px", borderRadius: "42px", background: "linear-gradient(180deg,#fff8e6,#f8e2ad)", border: "7px solid #e6c68d", boxShadow: "0 20px 42px rgba(90,52,16,.34)", textAlign: "center" } }, [
        this.el("div", { key: "progress", style: { fontSize: "22px", fontWeight: 800, color: "#b07a2d", letterSpacing: "3px" } }, "HOW TO PLAY  " + step + " / 3"),
        this.el("div", { key: "title", style: { fontSize: "45px", fontWeight: 800, color: "#5a3410", lineHeight: 1.05, marginTop: "2px" } }, title),
        this.el("div", { key: "message", style: { fontSize: "27px", fontWeight: 600, color: "#8a6330", marginTop: "5px" } }, message),
        this.el("div", { key: "demo", style: { position: "relative", width: "920px", height: "360px", margin: "12px auto 0", overflow: "hidden" } }, demo),
        this.el("div", { key: "controls", style: { position: "relative", display: "inline-block", marginBottom: step === 3 ? "72px" : 0 } }, [
          this.el("div", { key: "next", onPointerDown: this.onTutorialNext, style: { display: "inline-block", minWidth: "220px", padding: "12px 42px", borderRadius: "34px", background: "linear-gradient(180deg,#8ed14e,#5aab24)", border: "5px solid #fdf3d8", boxShadow: "0 6px 0 #3c7a12", fontSize: "34px", fontWeight: 800, color: "#fff", cursor: "pointer" } }, step < 3 ? "Next" : "Start Game"),
          step === 3 ? this.el("img", { key: "start-hand", src: "assets/handNudge.webp", alt: "Tap Start Game", draggable: false, style: { position: "absolute", left: "50%", top: "64px", width: "78px", marginLeft: "-30px", zIndex: 5, pointerEvents: "none", animation: "tutorialStartPoint 1.1s ease-in-out infinite", filter: "drop-shadow(0 7px 7px rgba(90,52,16,.24))" } }) : null
        ])
      ]));
  }

  sprites() {
    const s = this.state;
    if (s.screen === "cover") return null;
    const cfg = this.cfg();
    const out = [];
    const showSub = s.level <= 3;

    if (cfg.mode === "pack") {
      out.push(this.el("img", {
        key: "tray", src: "assets/tray.png", alt: "", draggable: false,
        style: { position: "absolute", left: TRAY.x + "px", top: TRAY.y + "px", width: TRAY.w + "px", height: TRAY.h + "px", filter: "drop-shadow(0 10px 14px rgba(140,90,20,.24))" }
      }));
      const g = this.trayGrid(cfg.n);
      const firstTray = s.ones.find(o => o.st === "tray");
      s.ones.forEach(o => {
        if (o.st === "packed") return;
        let p, size, op = 1, z = 3, anim = "none", tr = "left 380ms ease, top 380ms ease, width 340ms ease, opacity 300ms ease";
        if (o.st === "tray") { p = this.trayPos(o.slot, g); size = g.size; }
        else { p = this.slotPos(o.bs, 104); size = 104; z = 2; }
        if (s.tut === 1 && o.id !== (firstTray || {}).id) op = 0.42;
        if (s.glowAll && o.st === "box") anim = "tenBounce 620ms " + (o.bs * 45) + "ms ease-in-out";
        if (s.sealed && o.st === "box") op = 0;
        const grab = o.st === "tray" && !s.locked && !s.recap;
        out.push(this.el("img", {
          key: o.id, src: "assets/ladoo.png", alt: "one", draggable: false,
          onPointerDown: (e) => this.onDown(e, o), onPointerMove: this.onMove, onPointerUp: this.onUp, onPointerCancel: this.onUp,
          style: {
            position: "absolute", left: p.x + "px", top: p.y + "px", width: size + "px", height: "auto",
            zIndex: z, opacity: op, transition: tr, animation: anim,
            filter: (s.tut === 1 && o.id === (firstTray || {}).id)
              ? "drop-shadow(0 0 18px rgba(255,214,92,1)) drop-shadow(0 6px 6px rgba(140,90,20,.3))"
              : "drop-shadow(0 6px 6px rgba(140,90,20,.26))",
            touchAction: "none", userSelect: "none", cursor: grab ? "grab" : "default", pointerEvents: grab ? "auto" : "none"
          }
        }));
      });
      if (s.glowAll || s.nine) {
        out.push(this.el("div", {
          key: "ring",
          style: {
            position: "absolute", left: (BOX.x + 26) + "px", top: (BOX.y + 26) + "px", width: (BOX.w - 52) + "px", height: (BOX.h - 52) + "px",
            border: "7px solid rgba(255,214,92,.95)", borderRadius: "30px", zIndex: 4, pointerEvents: "none",
            boxShadow: "0 0 34px 10px rgba(255,200,70,.5), inset 0 0 30px rgba(255,214,92,.45)",
            animation: "groupRing 380ms ease-out both"
          }
        }));
      }
      if (s.tut === 2) {
        out.push(this.el("div", {
          key: "tutbox",
          style: {
            position: "absolute", left: (BOX.x - 16) + "px", top: (BOX.y - 16) + "px", width: (BOX.w + 32) + "px", height: (BOX.h + 32) + "px",
            border: "8px solid rgba(255,214,92,.95)", borderRadius: "50px", zIndex: 6, pointerEvents: "none",
            boxShadow: "0 0 40px 12px rgba(255,200,70,.55)", animation: "emptyGlow 1.1s ease-in-out infinite"
          }
        }));
      }
      if (s.hand && !s.locked && !s.recap) {
        const free = s.ones.find(o => o.st === "tray");
        if (free) {
          const a = this.trayPos(free.slot, g), b = this.slotPos(s.inBox, 104);
          const handX = a.x + g.size * 0.45, handY = a.y + g.size * AR * 0.35;
          out.push(this.el("div", {
            key: "hand",
            style: {
              position: "absolute", left: handX + "px", top: handY + "px", width: "84px", height: "104px", zIndex: 62, pointerEvents: "none",
              "--dx": (b.x + 52 - handX) + "px", "--dy": (b.y + 46 - handY) + "px", animation: "nudge 2.6s ease-in-out infinite"
            }
          }, this.el("img", { src: "assets/handNudge.webp", alt: "Drag the ladoo", draggable: false, style: { width: "84px", height: "auto", display: "block", filter: "drop-shadow(0 7px 7px rgba(90,52,16,.24))" } })));
        }
      }
    }

    /* plate + finished tens (pack levels) */
    if (cfg.mode === "pack") {
      out.push(this.el("img", {
        key: "plate", src: "assets/plate.png", alt: "", draggable: false,
        style: { position: "absolute", left: PLATE.x + "px", top: PLATE.y + "px", width: PLATE.w + "px", height: "auto", filter: "drop-shadow(0 10px 14px rgba(140,90,20,.24))" }
      }));
      for (let i = 0; i < s.tens; i++) {
        const t = this.plateSlot(i, cfg.need);
        out.push(this.boxSprite(t.size, true, showSub, "ten" + i, {
          left: t.x + "px", top: t.y + "px", zIndex: 5,
          animation: (i === s.tens - 1 && s.spark) ? "popIn 520ms cubic-bezier(.34,1.5,.64,1) both" : "none"
        }));
      }
      if (s.spark && s.tens > 0) {
        const t = this.plateSlot(s.tens - 1, cfg.need);
        for (let k = 0; k < 6; k++) out.push(this.el("div", {
          key: "sp" + s.spark + k,
          style: {
            position: "absolute", left: (t.x + 10 + k * (t.size - 20) / 5) + "px", top: (t.y + t.size * 0.3) + "px",
            width: "18px", height: "18px", borderRadius: "50%", zIndex: 7, pointerEvents: "none",
            background: "radial-gradient(circle,#fff8dc,rgba(255,225,130,0) 70%)", animation: "sparkle 900ms " + (k * 80) + "ms ease-out both"
          }
        }));
      }
      /* the sealed box: sits on the packing box, then travels to the plate */
      if (s.sealed) {
        const target = s.fly && s.fly.moving ? this.plateSlot(s.tens, cfg.need) : null;
        const home = { x: BOX.x + BOX.w / 2 - 152, y: BOX.y + BOX.h / 2 - 152, size: 304 };
        const cur = target || home;
        out.push(this.boxSprite(cur.size, true, showSub, "sealed", {
          left: cur.x + "px", top: cur.y + "px", zIndex: 40,
          transition: "left 820ms cubic-bezier(.4,0,.3,1), top 820ms cubic-bezier(.4,0,.3,1), width 820ms cubic-bezier(.4,0,.3,1)",
          animation: target ? "none" : "popIn 420ms cubic-bezier(.34,1.5,.64,1) both"
        }));
      }
    }

    /* build / quiz mat */
    if (cfg.mode === "build" || cfg.mode === "quiz") {
      const tens = cfg.mode === "quiz" ? cfg.qTens : s.bTens;
      const ones = cfg.mode === "quiz" ? cfg.qOnes : s.bOnes;
      for (let i = 0; i < tens; i++) {
        const p = this.matTenPos(i);
        out.push(this.boxSprite(p.size, true, false, "mt" + i, {
          left: p.x + "px", top: p.y + "px", zIndex: 5,
          cursor: cfg.mode === "build" ? "pointer" : "default",
          animation: "popIn 340ms ease-out both"
        }));
        if (cfg.mode === "build") out.push(this.el("div", {
          key: "mth" + i, onPointerDown: () => this.removeItem("ten", i),
          style: { position: "absolute", left: p.x + "px", top: p.y + "px", width: p.size + "px", height: p.size + "px", zIndex: 6, cursor: "pointer" }
        }));
      }
      for (let i = 0; i < ones; i++) {
        const p = this.matOnePos(i);
        out.push(this.el("img", {
          key: "mo" + i, src: "assets/ladoo.png", alt: "one", draggable: false,
          onPointerDown: cfg.mode === "build" ? () => this.removeItem("one", i) : null,
          style: {
            position: "absolute", left: p.x + "px", top: p.y + "px", width: p.size + "px", height: "auto", zIndex: 5,
            filter: "drop-shadow(0 6px 6px rgba(140,90,20,.26))", cursor: cfg.mode === "build" ? "pointer" : "default",
            animation: "popIn 320ms ease-out both"
          }
        }));
      }
      if (cfg.mode === "build") {
        out.push(this.el("div", { key: "sup", style: { position: "absolute", left: "86px", top: "224px", width: "300px", zIndex: 5 } }, [
          this.el("div", { key: "l1", style: { fontSize: "26px", fontWeight: 800, color: "#8a6330", letterSpacing: "1.4px", textAlign: "center" } }, "DRAG A TEN"),
          this.el("div", { key: "b", onPointerDown: (e) => this.onSupplyDown(e, "ten"), style: { position: "relative", width: "176px", margin: "6px auto 0", cursor: "grab", touchAction: "none" } },
            [this.boxSprite(176, true, false, "supbox", { position: "relative", left: 0, top: 0 })]),
          this.el("div", { key: "l2", style: { fontSize: "26px", fontWeight: 800, color: "#8a6330", letterSpacing: "1.4px", textAlign: "center", marginTop: "34px" } }, "DRAG A ONE"),
          this.el("div", { key: "o", onPointerDown: (e) => this.onSupplyDown(e, "one"), style: { width: "104px", margin: "8px auto 0", cursor: "grab", touchAction: "none" } },
            [this.ladooImg(104, { filter: "drop-shadow(0 8px 8px rgba(140,90,20,.28))" })])
        ]));
      }
      if (s.ghost) {
        const gz = s.ghost.kind === "ten" ? 152 : 76;
        const rejected = s.ghost.rejected;
        out.push(this.el("div", {
          key: "ghost",
          style: {
            position: "absolute", left: (s.ghost.x - gz / 2) + "px", top: (s.ghost.y - gz / 2) + "px",
            width: gz + "px", zIndex: 70, pointerEvents: "none", opacity: 0.92,
            transform: rejected ? "none" : "scale(1.06)",
            animation: rejected ? "rejectReturn 600ms ease-out both" : "none",
            filter: rejected ? "drop-shadow(0 0 12px #ff304f) drop-shadow(0 0 22px rgba(255,48,79,.9))" : "none",
            "--return-x": (s.ghost.returnX || 0) + "px", "--return-y": (s.ghost.returnY || 0) + "px"
          }
        }, s.ghost.kind === "ten" ? [this.boxSprite(gz, true, false, "gh", { position: "relative", left: 0, top: 0 })] : [this.ladooImg(gz)]));
      }
      if (s.reveal) {
        const p = this.matTenPos(0);
        const dots = [];
        for (let i = 0; i < 10; i++) dots.push(this.el("div", {
          key: "d" + i,
          style: {
            position: "absolute", left: (18 + (i % 5) * 44) + "px", top: (30 + Math.floor(i / 5) * 46) + "px",
            width: "38px", height: "38px", borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#ffcf6a,#e08a1f)",
            boxShadow: "0 2px 3px rgba(120,70,10,.35)", animation: "popIn 300ms " + (i * 60) + "ms ease-out both"
          }
        }));
        out.push(this.el("div", {
          key: "reveal",
          style: {
            position: "absolute", left: p.x + "px", top: p.y + "px", width: "240px", height: "132px", zIndex: 60,
            borderRadius: "22px", background: "linear-gradient(180deg,#fff8e6,#f6e0b0)", border: "6px solid #e6c68d",
            boxShadow: "0 12px 24px rgba(120,80,20,.3)", animation: "popIn 340ms ease-out both"
          }
        }, dots));
      }
    }
    return out;
  }

  slotNodes() {
    const s = this.state;
    if (this.cfg().mode !== "pack") return null;
    const out = [];
    for (let i = 0; i < 10; i++) {
      const r = this.slotRect(i);
      const filled = i < s.inBox;
      const isNext = i === s.inBox;
      let anim = "none";
      if (s.nine && filled) anim = "slotPulse 900ms ease-in-out 2";
      if (s.nine && isNext) anim = "emptyGlow 800ms ease-in-out infinite";
      if (s.overBox && isNext) anim = "emptyGlow 700ms ease-in-out infinite";
      out.push(this.el("div", {
        key: "s" + i,
        style: {
          position: "absolute", left: (r.cx - SLOT / 2) + "px", top: (r.cy - SLOT / 2) + "px",
          width: SLOT + "px", height: SLOT + "px", borderRadius: "50%",
          background: filled ? "rgba(200,130,32,.16)" : "radial-gradient(circle at 50% 40%,#d9922f,#e8a944)",
          boxShadow: "inset 0 3px 6px rgba(150,95,20,.3)",
          border: isNext && (s.nine || s.overBox) ? "5px dashed #fff2c8" : "5px solid rgba(255,235,180,.28)",
          animation: anim, pointerEvents: "none"
        }
      }));
    }
    return out;
  }

  progressNodes() {
    const lv = this.state.level, out = [];
    for (let i = 0; i < 5; i++) out.push(this.el("div", {
      key: "c" + i,
      style: { position: "absolute", left: (44 + i * 58) + "px", top: "22px", width: "24px", height: "8px", borderRadius: "4px", background: i + 1 < lv ? "#7a3fd1" : "rgba(255,248,230,.75)", transition: "background 400ms ease" }
    }));
    for (let i = 1; i <= LEVELS.length; i++) {
      const done = i < lv, active = i === lv;
      out.push(this.el("div", {
        key: "n" + i,
        style: {
          position: "absolute", left: ((i - 1) * 58) + "px", top: "4px", width: "44px", height: "44px", borderRadius: "50%",
          display: "grid", placeItems: "center", fontSize: "26px", fontWeight: 700,
          background: active ? "#7a3fd1" : done ? "#b98bee" : "rgba(255,248,230,.9)",
          color: active || done ? "#fff" : "#8a6330",
          border: "3px solid " + (active || done ? "#fff8e6" : "#e0be85"),
          boxShadow: active ? "0 3px 0 #5a1fa8" : "none",
          transform: active ? "scale(1.1)" : "scale(1)", transition: "all 400ms ease"
        }
      }, done ? "\u2713" : String(i)));
    }
    return out;
  }

  confettiNodes() {
    if (!this.state.confetti) return null;
    const colors = ["#ee3d6b", "#ffd34e", "#7a3fd1", "#58bd58", "#ff8b2d", "#32b7d8", "#fff3b0"];
    const out = [];
    const random = (i, salt) => {
      const x = Math.sin((i + 1) * salt) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < 76; i++) {
      const side = i % 2, sourceX = side ? 1242 : 430, sourceY = 710;
      const spread = (random(i, 12.9898) * 2 - 1) * 390;
      const rise = 260 + random(i, 78.233) * 330;
      const drift = spread * (1.05 + random(i, 37.719) * 0.35);
      const fall = 90 + random(i, 19.191) * 170;
      const w = 9 + Math.round(random(i, 45.164) * 9);
      out.push(this.el("div", {
        key: "confetti-" + this.state.confetti + "-" + i,
        style: {
          position: "absolute", left: sourceX + "px", top: sourceY + "px",
          width: w + "px", height: Math.round(w * (1.2 + random(i, 91.73))) + "px",
          borderRadius: i % 3 === 0 ? "50%" : "3px", background: colors[i % colors.length],
          boxShadow: "0 2px 3px rgba(90,52,16,.18)", opacity: 0,
          "--mid-x": (spread * 0.62) + "px", "--mid-y": (-rise) + "px",
          "--end-x": drift + "px", "--end-y": fall + "px",
          "--spin": ((random(i, 63.21) * 2 - 1) * 900) + "deg",
          "--mid-spin": ((random(i, 63.21) * 2 - 1) * 495) + "deg",
          animation: "confettiPop " + (1400 + Math.round(random(i, 28.41) * 520)) + "ms " + Math.round(random(i, 54.17) * 170) + "ms cubic-bezier(.18,.72,.32,1) both"
        }
      }));
    }
    return out;
  }

  /* ---------- learning strip ---------- */
  eqStrip() {
    const e = this.state.eq;
    if (!e) return null;
    const big = (t, c) => this.el("span", { key: "b" + t, style: { fontSize: "46px", fontWeight: 800, color: c || "#ee3d6b", lineHeight: 1 } }, t);
    const wordy = (t) => this.el("span", { key: "w" + t, style: { fontSize: "32px", fontWeight: 700, color: "#5a3410", letterSpacing: "1.4px" } }, t);
    const row = (kids, key) => this.el("div", { key: key, style: { display: "flex", alignItems: "center", gap: "16px", justifyContent: "center", flexWrap: "wrap" } }, kids);
    if (e.kind === "nine") return this.el("div", { style: { textAlign: "center" } }, [
      row([big("9"), wordy("ONES")], "r1"),
      this.el("div", { key: "s", style: { fontSize: "26px", fontWeight: 600, color: "#8a6330", lineHeight: 1.15 } }, "One more makes a ten!")
    ]);
    if (e.kind === "tenOnes") return row([this.ladooImg(56), big("10"), wordy("ONES")], "r");
    if (e.kind === "oneTen") return this.el("div", { style: { animation: "labelSwap 460ms ease-out both" } },
      row([big("1"), wordy("TEN"), this.el("span", { key: "x", style: { fontSize: "28px", fontWeight: 600, color: "#8a6330" } }, "(10 ones inside)")], "r"));
    return row([big("10"), wordy("ONES"), big("=", "#5a3410"), big("1"), wordy("TEN")], "r");
  }

  quizOptions() {
    const cfg = this.cfg(), s = this.state;
    if (cfg.mode !== "quiz" || s.recap) return null;
    return cfg.options.map(n => this.el("div", {
      key: n, onPointerDown: () => this.onPick(n),
      style: {
        width: "216px", height: "104px", borderRadius: "34px", display: "grid", placeItems: "center", cursor: "pointer",
        background: s.quizPick === n ? "linear-gradient(180deg,#ffd7e2,#f9b9c9)" : "linear-gradient(180deg,#fff8e6,#f6e0b0)",
        border: "6px solid #fdf3d8", boxShadow: "0 7px 0 #d9b878,0 10px 16px rgba(120,80,20,.2)",
        fontSize: "58px", fontWeight: 800, color: "#5a3410"
      }
    }, String(n)));
  }

  /* ---------- recap + done ---------- */
  recapPanel() {
    const s = this.state;
    if (s.screen === "done") {
      return this.el("div", {
        style: {
          width: "880px", padding: "42px 40px", borderRadius: "44px", background: "linear-gradient(180deg,#fff8e6,#f8e2ad)",
          border: "7px solid #e6c68d", boxShadow: "0 20px 40px rgba(90,52,16,.36)", textAlign: "center", animation: "popIn 480ms cubic-bezier(.34,1.5,.64,1) both"
        }
      }, [
        this.el("div", { key: "t", style: { fontSize: "58px", fontWeight: 800, color: "#ee3d6b", lineHeight: 1.05 } }, "FACTORY COMPLETE!"),
        this.el("div", { key: "q", style: { fontSize: "34px", fontWeight: 700, color: "#5a3410", marginTop: "14px" } }, "What is one ten?"),
        this.el("div", { key: "a", style: { fontSize: "40px", fontWeight: 800, color: "#5a3410", marginTop: "6px" } }, "One ten is a group of ten ones."),
        this.el("div", { key: "e", style: { display: "flex", gap: "28px", justifyContent: "center", marginTop: "22px", flexWrap: "wrap" } },
          ["13 = 1 TEN + 3 ONES", "24 = 2 TENS + 4 ONES", "47 = 4 TENS + 7 ONES"].map(t =>
            this.el("div", { key: t, style: { fontSize: "26px", fontWeight: 700, color: "#8a6330", background: "#fdf0cf", border: "3px solid #e6c68d", borderRadius: "20px", padding: "6px 16px" } }, t))),
        this.el("div", { key: "btns", style: { display: "flex", gap: "24px", justifyContent: "center", marginTop: "30px" } }, [
          this.el("div", { key: "p", onPointerDown: this.onPlayAgain, style: { padding: "16px 50px", borderRadius: "38px", background: "linear-gradient(180deg,#8ed14e,#5aab24)", border: "5px solid #fdf3d8", boxShadow: "0 7px 0 #3c7a12", fontSize: "40px", fontWeight: 800, color: "#fff", cursor: "pointer" } }, "Play Again"),
          this.el("div", { key: "h", onPointerDown: this.onGoHome, style: { padding: "16px 50px", borderRadius: "38px", background: "linear-gradient(180deg,#9a63ea,#7a3fd1)", border: "5px solid #fff8e8", boxShadow: "0 7px 0 #5a1fa8", fontSize: "40px", fontWeight: 800, color: "#fff", cursor: "pointer" } }, "Home")
        ])
      ]);
    }
    if (!s.recap) return null;
    const cfg = this.cfg();
    const model = [];
    for (let i = 0; i < cfg.tens; i++) model.push(this.boxSprite(112, true, false, "rb" + i, { position: "relative", left: 0, top: 0 }));
    if (cfg.ones > 0) model.push(this.el("div", { key: "plus", style: { fontSize: "48px", fontWeight: 800, color: "#5a3410", margin: "0 6px" } }, "+"));
    for (let i = 0; i < cfg.ones; i++) model.push(this.el("div", { key: "ro" + i, style: { width: "46px" } }, [this.ladooImg(46)]));
    return this.el("div", {
      style: {
        width: "860px", padding: "34px 36px", borderRadius: "42px", background: "linear-gradient(180deg,#fff8e6,#f8e2ad)",
        border: "7px solid #e6c68d", boxShadow: "0 18px 36px rgba(90,52,16,.34)", textAlign: "center", animation: "popIn 460ms cubic-bezier(.34,1.5,.64,1) both"
      }
    }, [
      this.el("div", { key: "lv", style: { fontFamily: "'Baloo 2',sans-serif", fontSize: "28px", fontWeight: 800, letterSpacing: "3px", color: "#b07a2d" } }, "LEVEL " + s.level + " OF " + LEVELS.length + " COMPLETE"),
      this.el("div", { key: "t", style: { fontSize: "50px", fontWeight: 800, color: "#ee3d6b", lineHeight: 1.05, marginTop: "2px" } }, cfg.recapTitle),
      this.el("div", { key: "m", style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", flexWrap: "wrap", margin: "18px 0 10px", minHeight: "116px" } }, model),
      this.el("div", { key: "e", style: { fontSize: "46px", fontWeight: 800, color: "#5a3410", letterSpacing: "1px" } }, cfg.eq),
      this.el("div", { key: "b", onPointerDown: this.onNext, style: { display: "inline-block", marginTop: "26px", padding: "16px 56px", borderRadius: "40px", background: "linear-gradient(180deg,#8ed14e,#5aab24)", border: "5px solid #fdf3d8", boxShadow: "0 7px 0 #3c7a12", fontSize: "42px", fontWeight: 800, color: "#fff", cursor: "pointer" } },
        s.level >= LEVELS.length ? "Finish" : "Next Level")
    ]);
  }

  renderVals() {
    const s = this.state;
    const inGame = s.screen === "game" || s.screen === "done";
    const cfg = this.cfg();
    const left = cfg.mode === "pack" ? s.ones.filter(o => o.st === "tray").length : 0;
    const built = s.bTens * 10 + s.bOnes;
    return {
      stageRef: (el) => { this.stage = el; if (el) this.fit(); },
      coverIdle: s.screen === "cover",
      flipping: s.flipping,
      inGame: inGame,
      showBoard: inGame && !s.recap && s.screen !== "done",
      packMode: inGame && cfg.mode === "pack",
      matMode: inGame && (cfg.mode === "build" || cfg.mode === "quiz"),
      mission: cfg.mission,
      missionSub: cfg.sub,
      progressNodes: this.progressNodes(),
      confettiNodes: this.confettiNodes(),
      sprites: this.sprites(),
      slotNodes: this.slotNodes(),
      eqStrip: this.eqStrip(),
      quizOptions: this.quizOptions(),
      recapPanel: this.recapPanel(),
      tutorialPanel: this.preTutorialPanel(),
      leftLabel: cfg.mode === "pack" ? "ONES LEFT" : "SUPPLY",
      leftCount: cfg.mode === "pack" ? left : "\u221E",
      showLeftChip: cfg.mode !== "quiz",
      tensCount: cfg.mode === "pack" ? s.tens : cfg.mode === "quiz" ? cfg.qTens : s.bTens,
      showCounter: this.props.showCounter !== false && cfg.mode === "pack",
      counterText: s.inBox + " / 10 ONES",
      lidOn: s.lidOn,
      lidTransform: s.lidClosed ? "scaleY(1)" : "scaleY(0.04)",
      builtValue: cfg.mode === "quiz" ? (s.quizPick || "?") : built,
      builtBreak: cfg.mode === "quiz"
        ? cfg.qTens + " TENS + " + cfg.qOnes + " ONES"
        : s.bTens + (s.bTens === 1 ? " TEN + " : " TENS + ") + s.bOnes + (s.bOnes === 1 ? " ONE" : " ONES"),
      teachNote: null,
      caption: this.props.captions === false ? null : s.caption,
      confirmHome: s.confirmHome,
      muteIcon: s.muted
        ? React.createElement("svg", { width: 42, height: 42, viewBox: "0 0 44 44" }, [
            React.createElement("path", { key: "a", d: "M6 16h8l10-8v28l-10-8H6z", fill: "#7a3fd1" }),
            React.createElement("path", { key: "b", d: "M30 16l10 12M40 16L30 28", stroke: "#ee3d6b", strokeWidth: 5, strokeLinecap: "round" })
          ])
        : React.createElement("svg", { width: 42, height: 42, viewBox: "0 0 44 44" }, [
            React.createElement("path", { key: "a", d: "M6 16h8l10-8v28l-10-8H6z", fill: "#7a3fd1" }),
            React.createElement("path", { key: "b", d: "M29 15a10 10 0 0 1 0 14M34 10a17 17 0 0 1 0 24", fill: "none", stroke: "#7a3fd1", strokeWidth: 4.5, strokeLinecap: "round" })
          ]),
      onStart: this.onStart, onHome: this.onHome, onStay: this.onStay, onGoHome: this.onGoHome,
      onReplay: this.onReplay, onMute: this.onMute, onTutorialNext: this.onTutorialNext
    };
  }
}
  return Component;
};
