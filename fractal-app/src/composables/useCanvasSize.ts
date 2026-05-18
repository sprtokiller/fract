import { ref, onMounted, onUnmounted, type Ref } from 'vue';

export function useCanvasSize(containerRef: Ref<HTMLElement | null>, canvasRef: Ref<HTMLCanvasElement | null>) {
  const cssWidth = ref(0);
  const cssHeight = ref(0);
  const physWidth = ref(0);
  const physHeight = ref(0);

  let ro: ResizeObserver | null = null;

  function update() {
    const el = containerRef.value;
    const canvas = canvasRef.value;
    if (!el || !canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = el.clientWidth;
    const h = el.clientHeight;
    cssWidth.value = w;
    cssHeight.value = h;
    physWidth.value = Math.round(w * dpr);
    physHeight.value = Math.round(h * dpr);
    canvas.width = physWidth.value;
    canvas.height = physHeight.value;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  onMounted(() => {
    ro = new ResizeObserver(update);
    if (containerRef.value) ro.observe(containerRef.value);
    update();
  });

  onUnmounted(() => {
    ro?.disconnect();
  });

  return { cssWidth, cssHeight, physWidth, physHeight, update };
}
