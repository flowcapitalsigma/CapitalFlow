'use client'

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";

interface ProductImageCarouselProps {
  images: string[];
  alt: string;
}

const SWIPE_THRESHOLD = 50; // px acumulados antes de disparar el cambio

// dir > 0  => "siguiente": la nueva imagen entra por la IZQUIERDA,
//             la imagen actual sale por la DERECHA (como pediste).
// dir < 0  => "anterior": efecto espejo (entra por la derecha, sale por la izquierda).
const variants: Variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
  center: {
    x: "0%",
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
};

export function ProductImageCarousel({ images, alt }: ProductImageCarouselProps) {
  const safeImages = images.length > 0 ? images : ["/placeholder.webp"];

  // Guardamos índice y dirección juntos para que la animación sepa
  // hacia dónde debe entrar/salir cada imagen.
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);

  const paginate = useCallback(
    (dir: number) => {
      setState(([prevIndex]) => {
        const length = safeImages.length;
        const nextIndex = (prevIndex + dir + length) % length;
        return [nextIndex, dir];
      });
    },
    [safeImages.length]
  );

  // --- Scroll horizontal (trackpad / mouse con rueda horizontal) ---
  const wheelAccum = useRef(0);
  const wheelResetTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelLocked = useRef(false);

  const handleWheel = (e: React.WheelEvent) => {
    // Ignora scroll predominantemente vertical (deja que la página scrollee normal)
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    if (safeImages.length <= 1) return;

    e.preventDefault();
    if (wheelLocked.current) return;

    wheelAccum.current += e.deltaX;

    if (wheelResetTimeout.current) clearTimeout(wheelResetTimeout.current);
    wheelResetTimeout.current = setTimeout(() => {
      wheelAccum.current = 0;
    }, 150);

    if (wheelAccum.current > SWIPE_THRESHOLD) {
      paginate(1);
      wheelAccum.current = 0;
      wheelLocked.current = true;
      setTimeout(() => (wheelLocked.current = false), 350);
    } else if (wheelAccum.current < -SWIPE_THRESHOLD) {
      paginate(-1);
      wheelAccum.current = 0;
      wheelLocked.current = true;
      setTimeout(() => (wheelLocked.current = false), 350);
    }
  };

  // --- Swipe táctil (móvil) ---
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;

    if (deltaX < -SWIPE_THRESHOLD) paginate(1); // swipe hacia la izquierda -> siguiente
    else if (deltaX > SWIPE_THRESHOLD) paginate(-1); // swipe hacia la derecha -> anterior

    touchStartX.current = null;
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none touch-pan-y"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.img
          key={index}
          src={safeImages[index]}
          alt={alt}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 32 },
            opacity: { duration: 0.15 },
          }}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />
      </AnimatePresence>

      {safeImages.length > 1 && (
        <>
          {/* Flechas para navegación con click, accesibilidad para quien no tiene trackpad/touch */}
          <button
            type="button"
            onClick={() => paginate(-1)}
            aria-label="Imagen anterior"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 grid place-items-center w-9 h-9 rounded-full bg-white/80 hover:bg-white shadow-md transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => paginate(1)}
            aria-label="Siguiente imagen"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 grid place-items-center w-9 h-9 rounded-full bg-white/80 hover:bg-white shadow-md transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Indicadores de posición */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
            {safeImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setState([i, i > index ? 1 : -1])}
                aria-label={`Ver imagen ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}