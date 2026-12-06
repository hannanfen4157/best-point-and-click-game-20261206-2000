// The Clockmaker's Apprentice — sound, synthesized live with Web Audio.
// No files, no network. When audio is unavailable every call is a silent
// no-op, so the game plays exactly the same with the sound off.
export function createAudio() {
  let ctx = null;
  let tickTimer = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, start, length, type = 'sine', gain = 0.12) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, ac.currentTime + start);
      amp.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + length);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(ac.currentTime + start);
      osc.stop(ac.currentTime + start + length + 0.05);
    } catch {
      // A tone that cannot play is simply not heard.
    }
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    click() {
      tone(660, 0, 0.07, 'triangle', 0.08);
    },
    pickup() {
      tone(523, 0, 0.1, 'sine', 0.1);
      tone(784, 0.09, 0.14, 'sine', 0.1);
    },
    hoot() {
      tone(330, 0, 0.22, 'sine', 0.14);
      tone(262, 0.26, 0.3, 'sine', 0.14);
    },
    // Twelve bells, one for each stroke of midnight, low to high.
    chime() {
      const notes = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568];
      notes.forEach((freq, i) => {
        tone(freq, i * 0.55, 1.4, 'sine', 0.12);
        tone(freq / 2, i * 0.55, 1.6, 'triangle', 0.06);
      });
    },
    // A soft tick-tock while the clock runs, about once a second.
    tickStart() {
      if (tickTimer !== null) return;
      let high = false;
      tickTimer = window.setInterval(() => {
        tone(high ? 880 : 740, 0, 0.05, 'square', 0.03);
        high = !high;
      }, 500);
    },
    tickStop() {
      if (tickTimer !== null) {
        window.clearInterval(tickTimer);
        tickTimer = null;
      }
    },
  };
}
