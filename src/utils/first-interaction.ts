export const INTERACTION_EVENT_TYPES = [
  "mousemove",
  "pointerdown",
  "click",
  "wheel",
  "keydown",
];

const didMouseMove = (event: MouseEvent) =>
  event.movementX !== 0 || event.movementY !== 0;

export const isPhysicalInteraction = (event: Event) => {
  if (!event.isTrusted) return false;
  if (event.type === "mousemove")
    return didMouseMove(event as MouseEvent);
  return true;
};
