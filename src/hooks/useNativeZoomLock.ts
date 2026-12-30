import { useEffect } from "react";
import {
  MULTI_TOUCH_PREVENT_MIN,
  ZOOM_LOCK_EVENTS,
} from "../config/viewport";

/**
 * Запрет нативного зума на iPhone (паттерн из censora):
 * viewport meta + touch-action: manipulation в CSS + блокировка Safari
 * gesture-событий. Дополнительно гасим только мультитач-touchmove,
 * не вмешиваясь в обычный одно-пальцевый скролл.
 */
export function useNativeZoomLock(): void {
  useEffect(() => {
    const blockGesture = (event: Event) => {
      event.preventDefault();
    };

    const blockPinchMove = (event: TouchEvent) => {
      if (event.touches.length >= MULTI_TOUCH_PREVENT_MIN) {
        event.preventDefault();
      }
    };

    for (const eventName of ZOOM_LOCK_EVENTS) {
      document.addEventListener(eventName, blockGesture, { passive: false });
    }
    document.addEventListener("touchmove", blockPinchMove, { passive: false });

    return () => {
      for (const eventName of ZOOM_LOCK_EVENTS) {
        document.removeEventListener(eventName, blockGesture);
      }
      document.removeEventListener("touchmove", blockPinchMove);
    };
  }, []);
}
