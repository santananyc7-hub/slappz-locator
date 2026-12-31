/**
 * One pinned bar at a time, on a phone.
 *
 * The homepage has two bars that pin to the bottom of the screen: FindBar (the route to the
 * locator) and the locator's own StickyCta (directions to the shop the customer picked).
 * They are separate components in separate trees, and without this they stacked — one
 * drawn on top of the other from the locator to the footer. StickyCta says when it is up
 * with a shop in it; FindBar stands down while that is true, because directions to a shop
 * someone chose beats an invitation to go and search.
 */
let up = false;
const listeners = new Set<() => void>();

export const directionsBar = {
  set(next: boolean) {
    if (next === up) return;
    up = next;
    listeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  get: () => up,
  getServer: () => false,
};
