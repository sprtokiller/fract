import { ref, type Ref } from 'vue';

export interface PointerState {
  x: number;
  y: number;
  down: boolean;
}

export function usePointerCanvas(canvasRef: Ref<HTMLCanvasElement | null>) {
  const pointer = ref<PointerState>({ x: 0, y: 0, down: false });

  function getPos(e: MouseEvent | TouchEvent): { x: number; y: number } {
    const canvas = canvasRef.value;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const src = 'touches' in e ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) / rect.width,
      y: (src.clientY - rect.top) / rect.height,
    };
  }

  function onMove(e: MouseEvent | TouchEvent) {
    const pos = getPos(e);
    pointer.value = { ...pointer.value, ...pos };
  }

  function onDown(e: MouseEvent | TouchEvent) {
    pointer.value = { ...getPos(e), down: true };
  }

  function onUp() {
    pointer.value = { ...pointer.value, down: false };
  }

  function attach() {
    const c = canvasRef.value;
    if (!c) return;
    c.addEventListener('mousemove', onMove);
    c.addEventListener('mousedown', onDown);
    c.addEventListener('mouseup', onUp);
    c.addEventListener('mouseleave', onUp);
    c.addEventListener('touchmove', onMove, { passive: true });
    c.addEventListener('touchstart', onDown, { passive: true });
    c.addEventListener('touchend', onUp);
  }

  function detach() {
    const c = canvasRef.value;
    if (!c) return;
    c.removeEventListener('mousemove', onMove);
    c.removeEventListener('mousedown', onDown);
    c.removeEventListener('mouseup', onUp);
    c.removeEventListener('mouseleave', onUp);
    c.removeEventListener('touchmove', onMove);
    c.removeEventListener('touchstart', onDown);
    c.removeEventListener('touchend', onUp);
  }

  return { pointer, attach, detach };
}
