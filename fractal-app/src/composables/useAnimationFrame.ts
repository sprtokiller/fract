import { onUnmounted } from 'vue';

export function useAnimationFrame(callback: (dt: number) => void) {
  let rafId = 0;
  let last = 0;
  let running = false;

  function tick(time: number) {
    const dt = last ? time - last : 0;
    last = time;
    callback(dt);
    if (running) rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  onUnmounted(stop);

  return { start, stop };
}
