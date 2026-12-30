import type { Transition, Variants } from "motion/react";

/**
 * Единые motion-пресеты приложения.
 * Только compositor-friendly свойства (opacity/transform), длительности согласованы.
 */

export const EASE_OUT: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

export const MOTION_TRANSITIONS = {
  instant: { duration: 0.16, ease: "easeOut" },
  fast: { duration: 0.2, ease: "easeOut" },
  base: { duration: 0.22, ease: EASE_OUT },
  slow: { duration: 0.26, ease: EASE_OUT },
  status: { delay: 0.08, duration: 0.24, ease: "easeOut" },
  controls: { delay: 0.1, duration: 0.26, ease: "easeOut" },
  layout: { duration: 0.2, ease: EASE_OUT },
  orb: { type: "spring", visualDuration: 0.45, bounce: 0.12 },
} satisfies Record<string, Transition>;

/** Переход между страницами рабочего пространства. */
export const PAGE_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.base },
  exit: { opacity: 0, y: -6, transition: MOTION_TRANSITIONS.instant },
};

/** Появление элемента списка/сообщения. */
export const FADE_UP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.fast },
};

/** Карточка в списке задач. */
export const LIST_ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.instant },
};

/** Уведомление в центре уведомлений. */
export const NOTIFICATION_VARIANTS: Variants = {
  hidden: { opacity: 0, y: -10, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: MOTION_TRANSITIONS.base },
  exit: { opacity: 0, x: 18, scale: 0.98, transition: MOTION_TRANSITIONS.instant },
};

/** Появление орба голосовой страницы. */
export const ORB_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.55 },
  visible: { opacity: 1, scale: 1, transition: MOTION_TRANSITIONS.orb },
};

/** Подпись статуса под орбом. */
export const STATUS_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.status },
};

/** Панель управления голосовой сессией. */
export const CONTROLS_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITIONS.controls },
};

/** Мобильная шторка сайдбара. */
export const DRAWER_VARIANTS: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: MOTION_TRANSITIONS.base },
  exit: { opacity: 0, x: -24, transition: MOTION_TRANSITIONS.instant },
};

/** Затемняющая подложка под мобильной шторкой. */
export const SCRIM_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: MOTION_TRANSITIONS.fast },
  exit: { opacity: 0, transition: MOTION_TRANSITIONS.instant },
};
