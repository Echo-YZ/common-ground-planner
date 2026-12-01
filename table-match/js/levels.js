/* Table Match – boards, tile kinds and icons. Everything here is made up for the Common Ground concept.
   Layout positions are in half-tile units: a tile at [x, y, z] covers x..x+2, y..y+2 on layer z.
   A tile is free when no tile on a higher layer overlaps it. */
window.TM_DATA = {
  kinds: {
    apple:  { name: 'Apple' },
    pear:   { name: 'Pear' },
    carrot: { name: 'Carrot' },
    bread:  { name: 'Bread' },
    teapot: { name: 'Teapot' },
    boot:   { name: 'Walking boot' },
    fish:   { name: 'Fish' },
    flower: { name: 'Flower' }
  },
  /* window: how many tiles in a row of the hidden solution share a mix of kinds. 3 = each three arrives together
     (easiest); 6 or 9 = kinds are mixed a little, so you need to think, but the solution never needs more
     than 6 tray spaces. Every board is solvable. */
  boards: [
    { id: 'warm-up', name: 'Warm-up', blurb: '12 tiles, 4 kinds, 2 layers. A gentle start.', kinds: ['apple', 'pear', 'carrot', 'bread'], window: 3,
      layout: [[1,1,0],[3,1,0],[5,1,0],[7,1,0],[1,4,0],[3,4,0],[5,4,0],[7,4,0],[2,2,1],[4,2,1],[6,2,1],[4,5,1]],
      fact: 'Fresh, frozen, tinned and dried fruit and vegetables all count towards your 5 A Day.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'sunday', name: 'Sunday Table', blurb: '30 tiles, 6 kinds, 3 layers.', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'fish'], window: 6,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,5].map(y => [x,y,1])),
        [[3,3,2],[5,3,2]]),
      fact: 'Sunday Table is a Common Ground idea for 2035: a weekly shared meal with neighbours. It isn’t a real service yet.', factSource: 'Common Ground concept' },
    { id: 'market', name: 'Market Day', blurb: '48 tiles, 8 kinds, 3 layers and two small piles.', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,3,5,7].map(y => [x,y,1])),
        [[2,4,2],[4,4,2],[6,4,2]],
        [[1,11,0],[1,11,1],[7,11,0],[7,11,1]]),
      fact: 'UK guidance for older adults suggests activities for strength and balance on at least 2 days a week. Carrying heavy shopping counts.', factSource: 'NHS: Physical activity guidelines for older adults' }
  ]
};

/* Icons: drawn for this game, chunky shapes with a dark outline so they read at small sizes. */
window.TM_ICONS = `
<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true"><defs>
<symbol id="i-apple" viewBox="0 0 48 48"><path d="M24 15c-4-3-13-3-16 5-3 9 3 21 9 23 3 1 5 0 7-1 2 1 4 2 7 1 6-2 12-14 9-23-3-8-12-8-16-5z" fill="#C88766" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 15c0-4 1-7 3-9" fill="none" stroke="#22281A" stroke-width="2.5" stroke-linecap="round"/><path d="M27 10c3-4 9-5 12-2-3 4-8 5-12 2z" fill="#4B5937" stroke="#22281A" stroke-width="2" stroke-linejoin="round"/></symbol>
<symbol id="i-pear" viewBox="0 0 48 48"><path d="M24 9c-4 0-5 4-5 8 0 4-7 7-8 15-1 8 6 12 13 12s14-4 13-12c-1-8-8-11-8-15 0-4-1-8-5-8z" fill="#98A283" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 9c0-3 1-5 3-6" fill="none" stroke="#22281A" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-carrot" viewBox="0 0 48 48"><path d="M31 15c4 3 4 7 2 10L16 43c-2 2-5 0-4-2l12-24c2-3 5-4 7-2z" fill="#D98B45" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 30l4 2M23 24l4 2" stroke="#22281A" stroke-width="2" stroke-linecap="round"/><path d="M31 15c-2-4-1-9 2-10M32 16c2-3 7-5 10-3M32 16c5-1 8 1 9 5" fill="none" stroke="#4B5937" stroke-width="3" stroke-linecap="round"/></symbol>
<symbol id="i-bread" viewBox="0 0 48 48"><path d="M7 27c0-9 8-15 17-15s17 6 17 15v9c0 2-1 4-4 4H11c-3 0-4-2-4-4z" fill="#C9955B" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 20l3 6M24 18l3 6M32 20l3 6" stroke="#22281A" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-teapot" viewBox="0 0 48 48"><path d="M33 26l9-7" stroke="#22281A" stroke-width="6" stroke-linecap="round"/><path d="M33 26l9-7" stroke="#6D8493" stroke-width="2.5" stroke-linecap="round"/><path d="M11 21c-6 0-6 11 0 11" fill="none" stroke="#22281A" stroke-width="3"/><path d="M10 28c0-8 6-13 14-13s14 5 14 13-6 13-14 13-14-5-14-13z" fill="#6D8493" stroke="#22281A" stroke-width="2.5"/><path d="M18 15c0-4 3-6 6-6s6 2 6 6z" fill="#3E5361" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="8" r="2" fill="#22281A"/></symbol>
<symbol id="i-boot" viewBox="0 0 48 48"><path d="M13 6h13v17l12 6c4 2 5 4 5 7v4H9V10c0-2 2-4 4-4z" fill="#4B5937" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 36h34" stroke="#22281A" stroke-width="2.5"/><path d="M19 13h7M19 18h7M19 23h8" stroke="#F0DDC6" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-fish" viewBox="0 0 48 48"><path d="M35 24l9-8v16z" fill="#3E5361" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><path d="M5 24c7-9 20-11 31 0-11 11-24 9-31 0z" fill="#3E5361" stroke="#22281A" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="22" r="2.6" fill="#FFFCF7"/><path d="M22 17c2 4 2 10 0 14" fill="none" stroke="#9FB3C2" stroke-width="2"/></symbol>
<symbol id="i-flower" viewBox="0 0 48 48"><path transform="translate(3 3) scale(0.1875)" fill="#D9A93E" stroke="#22281A" stroke-width="13" fill-rule="evenodd" d="M105.5 211.1C81.8 205.0 79.3 165.7 101.1 143.9C108.4 136.6 110.7 135.9 116.0 139.4C135.0 152.0 142.2 187.3 128.9 203.3C123.6 209.7 113.4 213.2 105.5 211.1ZM27.2 133.8C8.9 126.8 5.1 103.9 20.3 92.9C37.2 80.7 70.2 87.9 83.2 106.7L86.3 111.3L84.4 114.7C75.7 131.0 45.7 141.0 27.2 133.8ZM165.7 134.5C154.3 131.4 141.8 122.5 137.6 114.7L135.7 111.3L138.8 106.7C154.4 84.2 195.8 79.8 208.0 99.4C210.7 103.9 211.7 112.9 210.0 119.0C206.4 132.4 185.1 139.8 165.7 134.5ZM104.1 126.3C96.1 122.4 92.4 112.9 96.0 105.5C102.1 93.0 116.1 91.4 124.5 102.4C134.4 115.4 119.0 133.6 104.1 126.3ZM105.3 83.1C83.5 67.3 79.4 27.9 98.4 15.3C105.5 10.4 116.5 10.4 123.6 15.3C142.8 28.1 137.9 70.1 115.6 83.9C111.2 86.6 110.1 86.6 105.3 83.1Z"/></symbol>
</defs></svg>`;
