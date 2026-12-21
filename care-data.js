/* Plant care knowledge base for the Garden Planner.
   General, conservative guidance for home gardens in India. It is a starting point: every garden, soil and season differs.
   Water "days" = days between waterings in mild weather (first number: plants in the ground, second: plants in pots). */
(function(){
'use strict';

var STAGES = {seedling:'Seedling', growing:'Growing', flowering:'Flowering', fruiting:'Fruiting', harvesting:'Harvesting', dormant:'Resting'};

/* common pests and diseases: what to look for, and what to do (gentle, low-chemical steps first) */
var PESTS = {
  aphids:   {name:'Aphids',            signs:'Clusters of tiny insects on new shoots and under leaves; sticky leaves; curling.', action:'Wash them off with a firm spray of water, then spray neem oil in the evening. Repeat after a week.'},
  whitefly: {name:'Whitefly',          signs:'Tiny white flies that flutter up when you touch the plant; sticky, yellowing leaves.', action:'Spray neem oil in the evening, under the leaves too. Yellow sticky traps help.'},
  borer:    {name:'Fruit borer',       signs:'Small holes in fruit or pods, caterpillars inside.', action:'Pick off caterpillars and damaged fruit by hand, and spray neem oil on the plant.'},
  blight:   {name:'Leaf spots and blight', signs:'Brown spots, often with rings, on lower leaves, spreading upwards; worse in humid weather.', action:'Remove affected leaves, water the soil and not the leaves, and give the plant air. Use a suitable fungicide only as its label directs.', humid:true},
  thrips:   {name:'Thrips and mites',  signs:'Leaves curl upward, silvery streaks or fine webbing, tiny insects.', action:'Rinse the leaves, spray neem oil in the evening, and keep the plant well watered in hot weather.'},
  leafminer:{name:'Leaf miner',        signs:'White winding trails inside the leaves.', action:'Pick off and bin the affected leaves, and cover young plants with a fine net.'},
  mildew:   {name:'Mildew',            signs:'White powder or yellow patches on leaves, mostly in humid or damp weather.', action:'Remove affected leaves, give the plant more air and water the soil only.', humid:true},
  rust:     {name:'Rust',              signs:'Orange or brown powdery spots under the leaves.', action:'Remove affected leaves, and avoid wetting the leaves when you water.', humid:true},
  flea:     {name:'Flea beetle',       signs:'Many tiny round holes in the leaves.', action:'Cover young plants with a fine net, and keep the soil evenly moist.'},
  caterpillar:{name:'Caterpillars',    signs:'Chewed leaves and small green or brown caterpillars.', action:'Pick them off by hand, in the morning or evening.'},
  rustfly:  {name:'Root pests',        signs:'Tunnels or damage inside the roots; plants wilt for no clear reason.', action:'Cover seedlings with a fine net, rotate where you grow root crops, and keep the soil loose.'},
  slug:     {name:'Snails and slugs',  signs:'Ragged holes in the leaves and silvery trails, mostly after rain.', action:'Hand-pick at dusk and keep the base of the plant clear.'}
};

/* the standard feed pattern is built from a few feed types */
var F = {
  balanced: 'a balanced feed or compost',
  nitrogen: 'a nitrogen-rich feed (compost tea or vermicompost) for leaves',
  bloom:    'a phosphorus-rich bloom feed',
  fruit:    'a potassium-rich feed for fruit',
  light:    'a light dose of compost only'
};

function P(o){ return o; }
var PLANTS = {
  tomato: P({name:'Tomato', hi:'\u091f\u092e\u093e\u091f\u0930', group:'veg', stages:['seedling','growing','flowering','fruiting'],
    water:{ground:3, pot:2}, rainMm:8, heatWater:false, sun:'full', sunHours:'6 to 8', hot:36, cold:10,
    feed:{growing:{every:14,type:F.balanced}, flowering:{every:14,type:F.bloom}, fruiting:{every:14,type:F.fruit}},
    pests:['aphids','whitefly','borer','blight'], checkEvery:7, check:'Look under the leaves for insects and at the lower leaves for spots.', neemPrevent:true, weedSensitive:true,
    note:'Water the soil, not the leaves. In very hot weather (above about 36 \u00b0C) flowers may drop.'}),
  chilli: P({name:'Chilli', hi:'\u092e\u093f\u0930\u094d\u091a', group:'veg', stages:['seedling','growing','flowering','fruiting'],
    water:{ground:4, pot:3}, rainMm:8, heatWater:false, sun:'full', sunHours:'6 to 8', hot:38, cold:12,
    feed:{growing:{every:14,type:F.balanced}, flowering:{every:14,type:F.bloom}, fruiting:{every:14,type:F.fruit}},
    pests:['thrips','aphids','whitefly','borer'], checkEvery:7, check:'Check new leaves for curling or silvery streaks, and under the leaves for tiny insects.', neemPrevent:true, weedSensitive:true,
    note:'Chillies like to dry out a little between waterings.'}),
  carrot: P({name:'Carrot', hi:'\u0917\u093e\u091c\u0930', group:'veg', stages:['seedling','growing','harvesting'],
    water:{ground:3, pot:3}, rainMm:8, heatWater:false, sun:'full', sunHours:'6', hot:34, cold:5,
    feed:{growing:{every:21,type:F.light}},
    pests:['rustfly','leafminer','blight'], checkEvery:10, check:'Look at the tops for yellowing or tunnels, and check the soil is loose.', neemPrevent:false, weedSensitive:true,
    note:'Too much nitrogen gives leaves and small roots. Keep the soil loose and evenly moist.'}),
  spinach: P({name:'Spinach', hi:'\u092a\u093e\u0932\u0915', group:'veg', stages:['seedling','growing','harvesting'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'part', sunHours:'4 to 6', hot:30, cold:2,
    feed:{growing:{every:14,type:F.nitrogen}},
    pests:['aphids','leafminer','mildew'], checkEvery:7, check:'Look under the leaves for aphids and for white trails.', neemPrevent:false, weedSensitive:true,
    note:'A cool-season leaf. Above about 30 \u00b0C it bolts (flowers) and turns bitter: give shade.'}),
  lettuce: P({name:'Lettuce', hi:'\u0938\u0932\u093e\u0926 \u092a\u0924\u094d\u0924\u093e', group:'veg', stages:['seedling','growing','harvesting'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'part', sunHours:'4 to 6', hot:28, cold:2,
    feed:{growing:{every:14,type:F.nitrogen}},
    pests:['aphids','slug','mildew'], checkEvery:7, check:'Check the underside of leaves and the base of the plant for snails.', neemPrevent:false, weedSensitive:true,
    note:'A cool-season crop. Above about 28 \u00b0C it bolts and turns bitter: give afternoon shade.'}),
  radish: P({name:'Radish', hi:'\u092e\u0942\u0932\u0940', group:'veg', stages:['seedling','growing','harvesting'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'full', sunHours:'5 to 6', hot:32, cold:5,
    feed:{},
    pests:['flea','aphids'], checkEvery:7, check:'Look for tiny holes in the leaves, and for roots showing above the soil.', neemPrevent:false, weedSensitive:true,
    note:'A very quick crop that needs no feeding. Dry spells make radishes woody and very hot.'}),
  coriander: P({name:'Coriander', hi:'\u0927\u0928\u093f\u092f\u093e', group:'herb', stages:['seedling','growing','harvesting'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'part', sunHours:'4 to 6', hot:30, cold:2,
    feed:{growing:{every:14,type:F.nitrogen}},
    pests:['aphids','mildew'], checkEvery:7, check:'Look for aphids on the tips, and for flower buds starting to form.', neemPrevent:false, weedSensitive:true,
    note:'Above about 30 \u00b0C it runs to seed quickly. Sow a little every few weeks for fresh leaves.'}),
  basil: P({name:'Basil', hi:'\u092c\u0947\u0938\u093f\u0932', group:'herb', stages:['seedling','growing','harvesting','flowering'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'full', sunHours:'6', hot:38, cold:12,
    feed:{growing:{every:14,type:F.balanced}},
    pests:['aphids','whitefly','blight'], checkEvery:7, check:'Check the leaf tips for insects and pinch off any flower buds.', neemPrevent:false, weedSensitive:true,
    note:'Loves warmth and dislikes cold below about 12 \u00b0C. Pinch off the tips to keep it bushy.'}),
  mint: P({name:'Mint', hi:'\u092a\u0941\u0926\u0940\u0928\u093e', group:'herb', stages:['seedling','growing','harvesting'],
    water:{ground:2, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'part', sunHours:'3 to 5', hot:36, cold:5,
    feed:{growing:{every:21,type:F.light}},
    pests:['aphids','rust'], checkEvery:7, check:'Look at the underside of leaves for orange spots and tiny insects.', neemPrevent:false, weedSensitive:false,
    note:'Thirsty and tough. It spreads fast, so a pot is often best. Cut the tips often.'}),
  parsley: P({name:'Parsley', hi:'\u0905\u091c\u092e\u094b\u0926', group:'herb', stages:['seedling','growing','harvesting'],
    water:{ground:3, pot:2}, rainMm:6, heatWater:true, shallow:true, sun:'part', sunHours:'4 to 6', hot:32, cold:2,
    feed:{growing:{every:21,type:F.nitrogen}},
    pests:['aphids','caterpillar'], checkEvery:7, check:'Look for caterpillars and for yellowing outer stems.', neemPrevent:false, weedSensitive:true,
    note:'Slow to sprout (it can take weeks). Cut the outer stems and it keeps growing.'}),
  marigold: P({name:'Marigold', hi:'\u0917\u0947\u0902\u0926\u093e', group:'flower', stages:['seedling','growing','flowering','dormant'],
    water:{ground:3, pot:2}, rainMm:8, heatWater:false, sun:'full', sunHours:'6 to 8', hot:40, cold:8,
    feed:{growing:{every:21,type:F.balanced}, flowering:{every:14,type:F.bloom}},
    pests:['aphids','thrips','mildew'], checkEvery:10, check:'Look under the leaves for tiny insects and remove faded flowers.', neemPrevent:false, weedSensitive:false,
    note:'Tough and sun-loving. Removing faded flowers keeps new ones coming.'}),
  sunflower: P({name:'Sunflower', hi:'\u0938\u0942\u0930\u091c\u092e\u0941\u0916\u0940', group:'flower', stages:['seedling','growing','flowering'],
    water:{ground:4, pot:2}, rainMm:10, heatWater:false, sun:'full', sunHours:'6 to 8', hot:40, cold:8,
    feed:{growing:{every:14,type:F.balanced}, flowering:{every:21,type:F.fruit}},
    pests:['aphids','caterpillar'], checkEvery:10, check:'Look for aphids on the stem and caterpillars on the flower head.', neemPrevent:false, weedSensitive:false,
    note:'Deep roots: give a good drink less often. Tall plants may need support in wind.'}),
  cosmos: P({name:'Cosmos', hi:'\u0915\u0949\u0938\u092e\u0949\u0938', group:'flower', stages:['seedling','growing','flowering'],
    water:{ground:4, pot:3}, rainMm:8, heatWater:false, sun:'full', sunHours:'6', hot:38, cold:8,
    feed:{flowering:{every:28,type:F.bloom}},
    pests:['aphids','mildew'], checkEvery:10, check:'Look for aphids on the buds and white powder on the leaves.', neemPrevent:false, weedSensitive:false,
    note:'Blooms best in modest soil: too much feeding gives leaves and few flowers.'}),
  nasturtium: P({name:'Nasturtium', hi:'\u0928\u0948\u0938\u094d\u091f\u0930\u094d\u091f\u093f\u092f\u092e', group:'flower', stages:['seedling','growing','flowering'],
    water:{ground:3, pot:2}, rainMm:8, heatWater:true, sun:'full', sunHours:'4 to 6', hot:34, cold:8,
    feed:{},
    pests:['aphids','caterpillar'], checkEvery:7, check:'Look for aphids on the stems and caterpillars on the leaves.', neemPrevent:false, weedSensitive:false,
    note:'Skip the feeding: it flowers best in poor soil. Flowers and leaves are edible.'})
};

/* cities for weather: only the chosen city's coordinates are ever sent to the weather service */
var CITIES = [
  ['Delhi',28.61,77.21], ['Mumbai',19.08,72.88], ['Bengaluru',12.97,77.59], ['Hyderabad',17.39,78.49], ['Chennai',13.08,80.27],
  ['Kolkata',22.57,88.36], ['Pune',18.52,73.86], ['Ahmedabad',23.02,72.57], ['Jaipur',26.91,75.79], ['Lucknow',26.85,80.95],
  ['Chandigarh',30.73,76.78], ['Bhopal',23.26,77.41], ['Indore',22.72,75.86], ['Kochi',9.93,76.27], ['Patna',25.59,85.14],
  ['Nagpur',21.15,79.09], ['Guwahati',26.14,91.74], ['Dehradun',30.32,78.03], ['Visakhapatnam',17.69,83.22], ['Thiruvananthapuram',8.52,76.94]
];

window.CARE = {STAGES:STAGES, PESTS:PESTS, PLANTS:PLANTS, CITIES:CITIES, FEEDS:F};
})();
