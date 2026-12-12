// audio.js — short procedural WebAudio sounds, no audio files. The context
// starts on the first click, as browsers require; a mute toggle sits in the
// header. Every sound is a few oscillators with a quick envelope.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};
  var ctx = null, muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      var AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, delay) {
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var len = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource(); src.buffer = buf;
    var g = ac.createGain(); g.gain.value = gain || 0.06;
    var filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
    src.connect(filter); filter.connect(g); g.connect(ac.destination);
    src.start(t);
  }

  ED.audio = {
    toggleMute: function toggleMute() { muted = !muted; return muted; },
    isMuted: function isMuted() { return muted; },
    click: function () { tone(660, 0.06, 'triangle', 0.04); },
    card: function (type) {
      if (type === 'Attack') { noise(0.12, 0.07); tone(220, 0.1, 'sawtooth', 0.03, 110); }
      else if (type === 'Power') { tone(330, 0.25, 'triangle', 0.06, 660); }
      else { tone(440, 0.12, 'triangle', 0.05, 560); }
    },
    hit: function () { noise(0.15, 0.09); tone(140, 0.14, 'square', 0.04, 70); },
    hurt: function () { tone(180, 0.18, 'sawtooth', 0.05, 90); },
    coin: function () { tone(990, 0.08, 'square', 0.03); tone(1320, 0.12, 'square', 0.03, null, 0.07); },
    reward: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.05, null, i * 0.09); }); },
    phase: function () { tone(98, 0.6, 'sawtooth', 0.09, 49); noise(0.5, 0.05); },
    victory: function () { [392, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.06, null, i * 0.13); }); },
    defeat: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.06, null, i * 0.16); }); },
  };
})();
