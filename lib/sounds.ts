// Web Audio API sound effects — no external files needed

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.3,
  delay = 0
) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
    gainNode.gain.linearRampToValueAtTime(gain, ctx.currentTime + delay + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + delay + duration
    );
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Audio not available
  }
}

export function playCorrect() {
  // Triumphant rising chord
  playTone(523, 0.15, "sine", 0.25, 0);
  playTone(659, 0.15, "sine", 0.25, 0.1);
  playTone(784, 0.3, "sine", 0.3, 0.2);
  playTone(1047, 0.4, "sine", 0.25, 0.35);
}

export function playWrong() {
  // Gentle "try again" sound
  playTone(330, 0.15, "sine", 0.2, 0);
  playTone(277, 0.3, "sine", 0.2, 0.1);
}

export function playLessonStart() {
  // Fanfare
  playTone(392, 0.1, "sine", 0.2, 0);
  playTone(523, 0.1, "sine", 0.2, 0.12);
  playTone(659, 0.1, "sine", 0.2, 0.24);
  playTone(784, 0.5, "sine", 0.25, 0.36);
}

export function playLessonEnd() {
  // Triumphant close
  playTone(523, 0.15, "triangle", 0.2, 0);
  playTone(659, 0.15, "triangle", 0.2, 0.15);
  playTone(784, 0.15, "triangle", 0.2, 0.3);
  playTone(1047, 0.6, "triangle", 0.25, 0.45);
}

export function playClick() {
  playTone(800, 0.05, "square", 0.1, 0);
}
