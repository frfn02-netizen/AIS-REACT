/* Top-down vessel drawings for the hero sea. Each is drawn bow-up around
   (0, 0) in pixels, at a believable relative scale: a container ship is
   about three times the length of a tug. Colours come from the logo
   palette only (brand blue, navy, and their tints). */

const NAVY = "#304357";
const DEEP = "#1d2c3b";
const BRAND = "#1f7ab0";
const MID = "#3a8fc4";
const SKY = "#6db3dc";
const PALE = "#dcebf6";
const DECK = "#c9d8e4";
const WHITE = "#ffffff";

/* Hull: fine bow, parallel mid-body, slightly rounded transom. */
const hull = (len, beam, bluntness = 0.32) => {
  const h = len / 2;
  const b = beam / 2;
  const shoulder = -h + len * bluntness;
  return `M0 ${-h}C${b * 0.9} ${-h + len * 0.08} ${b} ${shoulder - len * 0.06} ${b} ${shoulder}L${b} ${h - 3}C${b} ${h - 1} ${b - 1.5} ${h} ${b - 3} ${h}L${-b + 3} ${h}C${-b + 1.5} ${h} ${-b} ${h - 1} ${-b} ${h - 3}L${-b} ${shoulder}C${-b} ${shoulder - len * 0.06} ${-b * 0.9} ${-h + len * 0.08} 0 ${-h}Z`;
};

const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

function containerShip() {
  const len = 78;
  const beam = 14;
  const tones = [BRAND, MID, SKY, PALE, NAVY, MID, BRAND, SKY];
  let stacks = "";
  for (let r = 0; r < 8; r++) {
    const y = -27 + r * 6.4;
    stacks += rect(-5.6, y, 5.2, 5.6, tones[r % tones.length], 'rx="0.6"');
    stacks += rect(0.4, y, 5.2, 5.6, tones[(r + 3) % tones.length], 'rx="0.6"');
  }
  return {
    len,
    beam,
    svg: `
      <path d="${hull(len, beam, 0.26)}" fill="${NAVY}"/>
      <path d="${hull(len - 4, beam - 3, 0.26)}" fill="${DECK}"/>
      ${stacks}
      ${rect(-8.5, 25.5, 17, 2.2, WHITE, 'rx="1"')}
      ${rect(-5.5, 24.5, 11, 9, WHITE, 'rx="1.5"')}
      ${rect(-1.8, 30, 3.6, 3, BRAND, 'rx="0.8"')}
      <path d="M0 -36L-2.5 -31H2.5Z" fill="${WHITE}" opacity="0.7"/>`,
  };
}

function tanker() {
  const len = 70;
  const beam = 13;
  let hatches = "";
  for (let r = 0; r < 6; r++) {
    const y = -22 + r * 7.6;
    hatches += `<circle cx="-3" cy="${y}" r="1.4" fill="${MID}"/><circle cx="3" cy="${y}" r="1.4" fill="${MID}"/>`;
  }
  return {
    len,
    beam,
    svg: `
      <path d="${hull(len, beam, 0.24)}" fill="${NAVY}"/>
      <path d="${hull(len - 4, beam - 3, 0.24)}" fill="${BRAND}"/>
      <line x1="0" y1="-28" x2="0" y2="20" stroke="${WHITE}" stroke-width="1.1" opacity="0.9"/>
      <line x1="-5" y1="-2" x2="5" y2="-2" stroke="${WHITE}" stroke-width="1.6"/>
      ${hatches}
      ${rect(-5.5, 21, 11, 10, WHITE, 'rx="1.5"')}
      ${rect(-7.5, 22, 15, 2, WHITE, 'rx="1"')}
      ${rect(-1.5, 27, 3, 2.6, NAVY, 'rx="0.6"')}`,
  };
}

function ferry() {
  const len = 52;
  const beam = 15;
  let boats = "";
  [-10, -2, 6].forEach((y) => {
    boats += rect(-7.4, y, 1.6, 4.5, BRAND, 'rx="0.8"');
    boats += rect(5.8, y, 1.6, 4.5, BRAND, 'rx="0.8"');
  });
  return {
    len,
    beam,
    svg: `
      <path d="${hull(len, beam, 0.36)}" fill="${NAVY}"/>
      ${rect(-6, -16, 12, 34, WHITE, 'rx="3"')}
      ${rect(-4.2, -12, 8.4, 24, PALE, 'rx="2"')}
      <path d="M-6 -14.5H6" stroke="${DEEP}" stroke-width="1.4"/>
      ${rect(-1.6, 5, 3.2, 4, BRAND, 'rx="0.8"')}
      ${boats}`,
  };
}

function tug() {
  const len = 24;
  const beam = 11;
  return {
    len,
    beam,
    svg: `
      <path d="${hull(len, beam, 0.42)}" fill="${NAVY}" stroke="${DEEP}" stroke-width="1.6"/>
      ${rect(-3.2, -6, 6.4, 8, WHITE, 'rx="1.2"')}
      ${rect(-2, -4.5, 4, 2, SKY, 'rx="0.5"')}
      <circle cx="0" cy="6" r="1.5" fill="${PALE}"/>
      <path d="M0 6V11" stroke="${PALE}" stroke-width="0.9"/>`,
  };
}

function fishing() {
  const len = 26;
  const beam = 8;
  return {
    len,
    beam,
    svg: `
      <line x1="-13" y1="2" x2="13" y2="2" stroke="${NAVY}" stroke-width="1" opacity="0.8"/>
      <circle cx="-13" cy="2" r="1" fill="${NAVY}"/>
      <circle cx="13" cy="2" r="1" fill="${NAVY}"/>
      <path d="${hull(len, beam, 0.4)}" fill="${NAVY}"/>
      <path d="${hull(len - 3, beam - 2.4, 0.4)}" fill="${DECK}"/>
      ${rect(-2.6, -6, 5.2, 6, WHITE, 'rx="1"')}
      <circle cx="0" cy="7" r="2" fill="${BRAND}"/>`,
  };
}

export const SHIPS = {
  cargo: containerShip(),
  tanker: tanker(),
  ferry: ferry(),
  tug: tug(),
  fishing: fishing(),
};
