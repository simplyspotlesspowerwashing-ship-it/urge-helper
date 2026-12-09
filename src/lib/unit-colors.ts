/** Unit colours, in course order (index 0 = Unit 1). The last is graduation. Plain module so server components can read them. */
export const UNIT_COLORS = ["#1f8a7a", "#2f7fb8", "#c8553d", "#7a5c99", "#c98a1b", "#4a8f3c", "#d49a2a"];
export const edgeOf = (c: string) => `color-mix(in oklab, ${c} 70%, black)`;
