/** State of the interface: screens, panels and pointer. */
export const ui = {
  screen: 'title' as 'title' | 'game',
  /** The briefing is open: it has its own music. */
  briefing: false,
  /** Seconds left for the message on screen. */
  msgT: 0,
  /** What the HUD showed last; '' forces a redraw. */
  hudKey: '',
  /** Joaquín lights the long fuse, instead of the short one. */
  fuse: false,
  invOpen: false, invSel: null as any, moreOpen: false,
  /** Pointer position and whether it is over the map. */
  mouse: null as [number, number, boolean] | null,
  hoverUi: null as any, hover: null as any, hoverT: 0, hoverKey: '',
  /** Seconds left of a tip opened with a long press. */
  tipHold: 0,
  drag: null as any,
  /** Glide after a swipe. */
  camV: null as [number, number] | null,
  keys: {} as Record<string, number>,
};
