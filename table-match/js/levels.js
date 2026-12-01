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
    flower: { name: 'Flower' },
    egg:    { name: 'Egg' },
    jam:    { name: 'Jam' }
  },
  /* Part 1: twelve tables, from a gentle warm-up to The Long Table.
     Part 2: six taller tables whose shapes are inspired by classic mahjong-solitaire layouts (a tortoise, a cat,
     a spider, a crab, a dragon and a fortress), redrawn five tiles wide for phones. They are not copies of any
     particular game's layouts, and the rule is still three of a kind into the tray. None of the tables are locked.
     window: how many tiles in a row of the hidden solution share a mix of kinds. 3 = each three arrives together
     (easiest); 6 or 9 = kinds are mixed a little, so you need to think, but the solution never needs more
     than 6 tray spaces. Every board is solvable. */
  boards: [
    { id: 'warm-up', name: 'Warm-up', kinds: ['apple', 'pear', 'carrot', 'bread'], window: 3,
      layout: [[1,1,0],[3,1,0],[5,1,0],[7,1,0],[1,4,0],[3,4,0],[5,4,0],[7,4,0],[2,2,1],[4,2,1],[6,2,1],[4,5,1]],
      fact: 'Fresh, frozen, tinned and dried fruit and vegetables all count towards your 5 A Day.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'walk', name: 'Morning Walk', kinds: ['apple', 'pear', 'boot', 'flower'], window: 3,
      layout: [].concat([0,2,4,6,8].map(x => [x,0,0]), [1,3,5,7].map(x => [x,3,0]), [0,2,4,6,8].map(x => [x,6,0]),
        [[1,1,1],[7,1,1],[3,4,1],[5,4,1]]),
      fact: 'Some activity is better than none, and every bit of moving counts, including a short walk.', factSource: 'UK Chief Medical Officers’ physical activity guidelines' },
    { id: 'cooking', name: 'Cooking Club', kinds: ['carrot', 'bread', 'egg', 'fish', 'teapot'], window: 6,
      layout: [].concat([2,4,6].map(x => [x,0,0]), [0,2,4,6,8].flatMap(x => [2,4,6].map(y => [x,y,0])),
        [[1,3,1],[3,3,1],[5,3,1],[7,3,1],[3,5,1],[5,5,1]]),
      fact: 'Starchy foods such as potatoes, bread, rice and pasta make a good base for meals. Wholegrain versions add fibre.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'sunday', name: 'Sunday Table', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'fish'], window: 6,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,5].map(y => [x,y,1])),
        [[3,3,2],[5,3,2]]),
      fact: 'Sunday Table is a Common Ground idea for 2035: a weekly shared meal with neighbours. It isn’t a real service yet.', factSource: 'Common Ground concept' },
    { id: 'allotment', name: 'Allotment', kinds: ['carrot', 'apple', 'pear', 'flower', 'boot', 'egg'], window: 6,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8].map(y => [x,y,0])),
        [[1,1,1],[7,1,1],[1,7,1],[7,7,1],[4,4,1]],
        [[1,1,2],[7,7,2],[4,4,2]]),
      fact: 'Heavy gardening, such as digging and shovelling, can count as an activity that strengthens your muscles.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'tea', name: 'Tea and Cake', kinds: ['teapot', 'jam', 'bread', 'egg', 'apple', 'pear', 'flower'], window: 6,
      layout: [].concat(
        [2,4,6].map(x => [x,0,0]), [0,2,4,6,8].flatMap(x => [2,4,6].map(y => [x,y,0])), [2,4,6].map(x => [x,8,0]),
        [[3,1,1],[5,1,1]], [1,3,5,7].flatMap(x => [3,5].map(y => [x,y,1])), [[3,7,1],[5,7,1]],
        [[2,4,2],[4,4,2],[6,4,2]]),
      fact: 'Aim for 6 to 8 cups or glasses of fluid a day. Water, lower-fat milk, tea and coffee all count.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'menus', name: 'Weekly Menus', kinds: ['fish', 'carrot', 'bread', 'egg', 'jam', 'apple', 'teapot'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8].map(y => [x,y,0])),
        [1,7].flatMap(x => [1,3,5,7].map(y => [x,y,1])), [[4,3,1],[4,5,1]],
        [[1,2,2],[7,2,2],[1,6,2],[7,6,2]]),
      fact: 'Try to eat at least 2 portions of fish a week, including 1 portion of oily fish.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'garden', name: 'Garden Party', kinds: ['flower', 'jam', 'teapot', 'apple', 'pear', 'bread', 'egg', 'boot'], window: 9,
      layout: [].concat(
        [2,4,6].map(x => [x,0,0]), [0,2,4,6,8].flatMap(x => [2,4,6,8].map(y => [x,y,0])), [2,4,6].map(x => [x,10,0]),
        [[3,1,1],[5,1,1]], [1,3,5,7].map(x => [x,3,1]), [[1,5,1],[7,5,1]], [1,3,5,7].map(x => [x,7,1]), [[3,9,1],[5,9,1]],
        [[2,5,2],[6,5,2]]),
      fact: 'Dancing, yoga and tai chi can all help with balance and flexibility.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'steady', name: 'Strong and Steady', kinds: ['boot', 'flower', 'apple', 'pear', 'carrot', 'fish', 'egg', 'teapot'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,5].map(y => [x,y,1])),
        [1,3,5,7].flatMap(x => [1,5].map(y => [x,y,2])),
        [[2,3,3],[4,3,3],[6,3,3]],
        [[1,9,0],[1,9,1],[1,9,2],[7,9,0],[7,9,1],[7,9,2]]),
      fact: 'If you’ve had a fall, or you’re worried about falling, it’s worth talking to a GP. They can suggest help such as balance exercises.', factSource: 'NHS: Falls' },
    { id: 'market', name: 'Market Day', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,3,5,7].map(y => [x,y,1])),
        [[2,4,2],[4,4,2],[6,4,2]],
        [[1,11,0],[1,11,1],[7,11,0],[7,11,1]]),
      fact: 'UK guidance for older adults suggests activities for strength and balance on at least 2 days a week. Carrying heavy shopping counts.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'harvest', name: 'Harvest Supper', kinds: ['carrot', 'apple', 'pear', 'bread', 'jam', 'egg', 'fish', 'teapot', 'flower'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,3,5,7].map(y => [x,y,1])),
        [2,4,6].flatMap(x => [2,4,6].map(y => [x,y,2])),
        [[4,4,3]]),
      fact: 'Try not to sit still for long stretches. Break up long periods of sitting with a little light activity.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'long-table', name: 'The Long Table', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 9,
      layout: [].concat(
        [0,2,4,6,8].flatMap(x => [0,2,4,6,8,10].map(y => [x,y,0])),
        [1,3,5,7].flatMap(x => [1,3,5,7,9].map(y => [x,y,1])),
        [2,4,6].flatMap(x => [4,6].map(y => [x,y,2])), [[4,2,2],[4,8,2]],
        [[3,5,3],[5,5,3]]),
      fact: 'Common Ground imagines Sunday Table growing into one long table for the whole street. It’s a design idea for 2035, not a real event yet.', factSource: 'Common Ground concept' },
    { id: 'tortoise', part: 2, name: 'The Tortoise', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 9,
      layout: [[0,0,0],[4,0,0],[8,0,0],[0,2,0],[2,2,0],[2,2,1],[4,2,0],[4,2,1],[6,2,0],[6,2,1],[8,2,0],[0,4,0],[2,4,0],[2,4,1],[2,4,2],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[4,4,4],[6,4,0],[6,4,1],[6,4,2],[8,4,0],[0,6,0],[2,6,0],[2,6,1],[2,6,2],[4,6,0],[4,6,1],[4,6,2],[4,6,3],[4,6,4],[6,6,0],[6,6,1],[6,6,2],[8,6,0],[0,8,0],[2,8,0],[2,8,1],[4,8,0],[4,8,1],[6,8,0],[6,8,1],[8,8,0],[0,10,0],[4,10,0],[8,10,0],[4,5,5],[2,5,3],[6,5,3],[4,1,2],[4,9,2],[0,5,1]],
      fact: 'Start slowly and build up bit by bit, especially if you haven’t been active for a while.', factSource: 'UK Chief Medical Officers’ physical activity guidelines' },
    { id: 'cat', part: 2, name: 'The Cat', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 9,
      layout: [[0,0,0],[0,0,1],[8,0,0],[8,0,1],[0,2,0],[0,2,1],[2,2,0],[2,2,1],[2,2,2],[4,2,0],[4,2,1],[4,2,2],[6,2,0],[6,2,1],[6,2,2],[8,2,0],[8,2,1],[0,4,0],[2,4,0],[2,4,1],[2,4,2],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[6,4,0],[6,4,1],[6,4,2],[8,4,0],[2,6,0],[2,6,1],[4,6,0],[4,6,1],[6,6,0],[6,6,1],[0,8,0],[2,8,0],[2,8,1],[4,8,0],[4,8,1],[4,8,2],[6,8,0],[6,8,1],[8,8,0],[0,10,0],[0,10,1],[2,10,0],[2,10,1],[4,10,0],[4,10,1],[6,10,0],[6,10,1],[6,10,2],[3,3,4],[5,3,4],[1,1,3],[7,1,3]],
      fact: 'Light activity counts too, such as getting up to make a cup of tea or moving around your home.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'spider', part: 2, name: 'The Spider', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 12,
      layout: [[0,0,0],[0,0,1],[8,0,0],[8,0,1],[2,2,0],[2,2,1],[2,2,2],[6,2,0],[6,2,1],[6,2,2],[0,4,0],[0,4,1],[2,4,0],[2,4,1],[2,4,2],[2,4,3],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[4,4,4],[4,4,5],[6,4,0],[6,4,1],[6,4,2],[6,4,3],[8,4,0],[8,4,1],[0,6,0],[0,6,1],[2,6,0],[2,6,1],[2,6,2],[2,6,3],[4,6,0],[4,6,1],[4,6,2],[4,6,3],[4,6,4],[4,6,5],[6,6,0],[6,6,1],[6,6,2],[6,6,3],[8,6,0],[8,6,1],[2,8,0],[2,8,1],[2,8,2],[6,8,0],[6,8,1],[6,8,2],[0,10,0],[0,10,1],[8,10,0],[8,10,1],[4,5,6]],
      fact: 'Choose unsaturated oils and spreads, and use them in small amounts.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'crab', part: 2, name: 'The Crab', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 12,
      layout: [[0,0,0],[0,0,1],[0,0,2],[8,0,0],[8,0,1],[8,0,2],[0,2,0],[0,2,1],[2,2,0],[6,2,0],[8,2,0],[8,2,1],[0,4,0],[2,4,0],[2,4,1],[2,4,2],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[6,4,0],[6,4,1],[6,4,2],[8,4,0],[0,6,0],[0,6,1],[2,6,0],[2,6,1],[2,6,2],[2,6,3],[4,6,0],[4,6,1],[4,6,2],[4,6,3],[4,6,4],[6,6,0],[6,6,1],[6,6,2],[6,6,3],[8,6,0],[8,6,1],[0,8,0],[2,8,0],[2,8,1],[2,8,2],[4,8,0],[4,8,1],[4,8,2],[4,8,3],[6,8,0],[6,8,1],[6,8,2],[8,8,0],[0,10,0],[4,10,0],[8,10,0],[4,6,5],[1,1,3],[7,1,3],[4,3,4]],
      fact: 'Fruit juice and smoothies only count as 1 portion of your 5 A Day, however much you drink.', factSource: 'NHS: The Eatwell Guide' },
    { id: 'dragon', part: 2, name: 'The Dragon', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 12,
      layout: [[0,0,0],[0,0,1],[0,0,2],[2,0,0],[2,0,1],[2,0,2],[4,0,0],[4,0,1],[4,0,2],[6,0,0],[6,0,1],[6,0,2],[8,0,0],[8,0,1],[8,2,0],[8,2,1],[8,2,2],[0,4,0],[0,4,1],[2,4,0],[2,4,1],[2,4,2],[2,4,3],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[6,4,0],[6,4,1],[6,4,2],[6,4,3],[8,4,0],[8,4,1],[8,4,2],[0,6,0],[0,6,1],[0,6,2],[0,8,0],[0,8,1],[0,8,2],[2,8,0],[2,8,1],[2,8,2],[2,8,3],[4,8,0],[4,8,1],[4,8,2],[4,8,3],[6,8,0],[6,8,1],[6,8,2],[6,8,3],[8,8,0],[8,8,1],[8,10,0],[8,10,1],[8,10,2],[4,0,3],[4,5,4],[4,8,4],[1,0,3],[7,8,4],[7,0,3]],
      fact: 'If you’re already active, 75 minutes of vigorous activity a week can give similar benefits to 150 minutes of moderate activity.', factSource: 'NHS: Physical activity guidelines for older adults' },
    { id: 'fortress', part: 2, name: 'The Fortress', kinds: ['apple', 'pear', 'carrot', 'bread', 'teapot', 'boot', 'fish', 'flower', 'egg', 'jam'], window: 12,
      layout: [[0,0,0],[0,0,1],[0,0,2],[0,0,3],[0,0,4],[2,0,0],[2,0,1],[4,0,0],[4,0,1],[6,0,0],[6,0,1],[8,0,0],[8,0,1],[8,0,2],[8,0,3],[8,0,4],[0,2,0],[0,2,1],[0,2,2],[8,2,0],[8,2,1],[8,2,2],[0,4,0],[0,4,1],[0,4,2],[4,4,0],[4,4,1],[4,4,2],[4,4,3],[4,4,4],[8,4,0],[8,4,1],[8,4,2],[0,6,0],[0,6,1],[0,6,2],[4,6,0],[4,6,1],[4,6,2],[4,6,3],[4,6,4],[8,6,0],[8,6,1],[8,6,2],[0,8,0],[0,8,1],[0,8,2],[8,8,0],[8,8,1],[8,8,2],[0,10,0],[0,10,1],[0,10,2],[0,10,3],[0,10,4],[2,10,0],[2,10,1],[4,10,0],[4,10,1],[6,10,0],[6,10,1],[8,10,0],[8,10,1],[8,10,2],[8,10,3],[8,10,4],[4,5,5],[2,1,2],[6,1,2],[2,9,2],[6,9,2],[4,5,6]],
      fact: 'In the Common Ground idea, one shared calendar shows the walks, Cooking Club and Sunday Table. It’s a design idea for 2035.', factSource: 'Common Ground concept' }
  ]
};
/* Short descriptions for the Tables list, worked out from each layout. */
window.TM_DATA.boards.forEach((b, i, all) => {
  const layers = Math.max(...b.layout.map(p => p[2])) + 1;
  b.part = b.part || 1;
  b.blurb = `${b.layout.length} tiles, ${b.kinds.length} kinds, ${layers} layers.` + (i === 0 ? ' A gentle start.' : '');
});

/* Icons: drawn for this game, chunky shapes with a dark outline so they read at small sizes. */
window.TM_ICONS = `
<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true"><defs>
<symbol id="i-apple" viewBox="0 0 48 48"><path d="M24 15c-4-3-13-3-16 5-3 9 3 21 9 23 3 1 5 0 7-1 2 1 4 2 7 1 6-2 12-14 9-23-3-8-12-8-16-5z" fill="#B3765C" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 15c0-4 1-7 3-9" fill="none" stroke="#1A2A27" stroke-width="2.5" stroke-linecap="round"/><path d="M27 10c3-4 9-5 12-2-3 4-8 5-12 2z" fill="#3E5F52" stroke="#1A2A27" stroke-width="2" stroke-linejoin="round"/></symbol>
<symbol id="i-pear" viewBox="0 0 48 48"><path d="M24 9c-4 0-5 4-5 8 0 4-7 7-8 15-1 8 6 12 13 12s14-4 13-12c-1-8-8-11-8-15 0-4-1-8-5-8z" fill="#729C77" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 9c0-3 1-5 3-6" fill="none" stroke="#1A2A27" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-carrot" viewBox="0 0 48 48"><path d="M31 15c4 3 4 7 2 10L16 43c-2 2-5 0-4-2l12-24c2-3 5-4 7-2z" fill="#C98F4E" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 30l4 2M23 24l4 2" stroke="#1A2A27" stroke-width="2" stroke-linecap="round"/><path d="M31 15c-2-4-1-9 2-10M32 16c2-3 7-5 10-3M32 16c5-1 8 1 9 5" fill="none" stroke="#3E5F52" stroke-width="3" stroke-linecap="round"/></symbol>
<symbol id="i-bread" viewBox="0 0 48 48"><path d="M7 27c0-9 8-15 17-15s17 6 17 15v9c0 2-1 4-4 4H11c-3 0-4-2-4-4z" fill="#B9A06C" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 20l3 6M24 18l3 6M32 20l3 6" stroke="#1A2A27" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-teapot" viewBox="0 0 48 48"><path d="M33 26l9-7" stroke="#1A2A27" stroke-width="6" stroke-linecap="round"/><path d="M33 26l9-7" stroke="#537D86" stroke-width="2.5" stroke-linecap="round"/><path d="M11 21c-6 0-6 11 0 11" fill="none" stroke="#1A2A27" stroke-width="3"/><path d="M10 28c0-8 6-13 14-13s14 5 14 13-6 13-14 13-14-5-14-13z" fill="#537D86" stroke="#1A2A27" stroke-width="2.5"/><path d="M18 15c0-4 3-6 6-6s6 2 6 6z" fill="#2F5058" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="8" r="2" fill="#1A2A27"/></symbol>
<symbol id="i-boot" viewBox="0 0 48 48"><path d="M13 6h13v17l12 6c4 2 5 4 5 7v4H9V10c0-2 2-4 4-4z" fill="#3E5F52" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 36h34" stroke="#1A2A27" stroke-width="2.5"/><path d="M19 13h7M19 18h7M19 23h8" stroke="#E3E3C9" stroke-width="2.5" stroke-linecap="round"/></symbol>
<symbol id="i-fish" viewBox="0 0 48 48"><path d="M35 24l9-8v16z" fill="#2F5058" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M5 24c7-9 20-11 31 0-11 11-24 9-31 0z" fill="#2F5058" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="22" r="2.6" fill="#F8F8EE"/><path d="M22 17c2 4 2 10 0 14" fill="none" stroke="#A9C6C4" stroke-width="2"/></symbol>
<symbol id="i-flower" viewBox="0 0 48 48"><path transform="translate(3 3) scale(0.1875)" fill="#D3B45A" stroke="#1A2A27" stroke-width="13" fill-rule="evenodd" d="M105.5 211.1C81.8 205.0 79.3 165.7 101.1 143.9C108.4 136.6 110.7 135.9 116.0 139.4C135.0 152.0 142.2 187.3 128.9 203.3C123.6 209.7 113.4 213.2 105.5 211.1ZM27.2 133.8C8.9 126.8 5.1 103.9 20.3 92.9C37.2 80.7 70.2 87.9 83.2 106.7L86.3 111.3L84.4 114.7C75.7 131.0 45.7 141.0 27.2 133.8ZM165.7 134.5C154.3 131.4 141.8 122.5 137.6 114.7L135.7 111.3L138.8 106.7C154.4 84.2 195.8 79.8 208.0 99.4C210.7 103.9 211.7 112.9 210.0 119.0C206.4 132.4 185.1 139.8 165.7 134.5ZM104.1 126.3C96.1 122.4 92.4 112.9 96.0 105.5C102.1 93.0 116.1 91.4 124.5 102.4C134.4 115.4 119.0 133.6 104.1 126.3ZM105.3 83.1C83.5 67.3 79.4 27.9 98.4 15.3C105.5 10.4 116.5 10.4 123.6 15.3C142.8 28.1 137.9 70.1 115.6 83.9C111.2 86.6 110.1 86.6 105.3 83.1Z"/></symbol>
<symbol id="i-egg" viewBox="0 0 48 48"><path d="M24 5c7 0 12 10 12 18 0 3-1 5-2 7H14c-1-2-2-4-2-7 0-8 5-18 12-18z" fill="#FAF7E6" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 14c1-3 3-5 5-6" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/><path d="M11 28h26c0 7-5 10-9 10v3h5c1 0 2 1 2 2v1H14v-1c0-1 1-2 2-2h5v-3c-4 0-10-3-10-10z" fill="#B3765C" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/></symbol>
<symbol id="i-jam" viewBox="0 0 48 48"><path d="M12 17h24v19c0 4-3 7-7 7H19c-4 0-7-3-7-7z" fill="#7E3F4A" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="24" width="16" height="10" rx="2" fill="#E3E3C9" stroke="#1A2A27" stroke-width="2"/><path d="M19 29h10" stroke="#7E3F4A" stroke-width="2.4" stroke-linecap="round"/><path d="M10 10h28l-2 7H12z" fill="#D3B45A" stroke="#1A2A27" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 10l-1 7M20 10v7M26 10v7M32 10l1 7" stroke="#A88E45" stroke-width="1.6"/></symbol>
</defs></svg>`;
