// Level table: each scene, its clock, and where its hidden differences live.
// Coordinates are in panel space (592 x 548); r is the click radius that counts.
export const PANEL_W = 592;
export const PANEL_H = 548;

export const LEVELS = [
  {
    id: "market",
    name: "Lantern Night Market",
    seconds: 120,
    hints: 3,
    differences: [
      { id: "lantern-teal", x: 96, y: 92, r: 40, label: "a lantern changed colour" },
      { id: "moon-full", x: 500, y: 74, r: 44, label: "the moon filled in" },
      { id: "bulb-gone", x: 242, y: 140, r: 34, label: "a string bulb vanished" },
      { id: "cat-gone", x: 398, y: 214, r: 42, label: "the roof cat slipped away" },
      { id: "awning-stripe", x: 300, y: 286, r: 46, label: "an awning stripe swapped" },
      { id: "window-dark", x: 78, y: 330, r: 38, label: "a window went dark" },
      { id: "extra-jar", x: 150, y: 452, r: 40, label: "an extra jar appeared" },
      { id: "kite-flip", x: 470, y: 196, r: 42, label: "the kite turned around" },
    ],
  },
  {
    id: "harbor",
    name: "Dawn Harbor",
    seconds: 110,
    hints: 3,
    differences: [
      { id: "sun-stripes", x: 118, y: 118, r: 48, label: "the sun grew stripes" },
      { id: "gull-gone", x: 330, y: 92, r: 36, label: "a gull flew off" },
      { id: "lighthouse-band", x: 512, y: 281, r: 42, label: "the lighthouse band changed" },
      { id: "sail-patch", x: 265, y: 312, r: 44, label: "the big sail lost its patch" },
      { id: "flag-colour", x: 406, y: 248, r: 36, label: "the harbour flag changed" },
      { id: "buoy-colour", x: 96, y: 442, r: 38, label: "the buoy changed colour" },
      { id: "crate-gone", x: 452, y: 452, r: 42, label: "a crate went missing" },
      { id: "boat-extra", x: 330, y: 402, r: 44, label: "a little boat appeared" },
      { id: "lamp-lit", x: 512, y: 140, r: 36, label: "the lighthouse lamp lit up" },
    ],
  },
  {
    id: "garden",
    name: "Clockwork Garden",
    seconds: 105,
    hints: 2,
    differences: [
      { id: "clock-hands", x: 296, y: 128, r: 50, label: "the clock tells another time" },
      { id: "owl-gone", x: 92, y: 196, r: 38, label: "the owl left its branch" },
      { id: "rose-colour", x: 150, y: 418, r: 36, label: "a rose changed colour" },
      { id: "mushroom-extra", x: 452, y: 462, r: 36, label: "an extra mushroom sprouted" },
      { id: "butterfly-move", x: 452, y: 250, r: 40, label: "the butterfly moved" },
      { id: "fountain-drop", x: 296, y: 368, r: 42, label: "a fountain drop vanished" },
      { id: "gear-tooth", x: 512, y: 330, r: 40, label: "a gear lost a tooth" },
      { id: "stone-pattern", x: 210, y: 500, r: 40, label: "a path stone changed pattern" },
      { id: "firefly-gone", x: 512, y: 110, r: 34, label: "a firefly blinked out" },
      { id: "key-turn", x: 82, y: 330, r: 38, label: "the winding key turned" },
    ],
  },
];

export function remainingCount(level, foundIds) {
  return level.differences.length - foundIds.size;
}

export function unfoundDifferences(level, foundIds) {
  return level.differences.filter((d) => !foundIds.has(d.id));
}
