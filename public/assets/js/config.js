/* ============================================================
   FANFOLD — owner configuration
   Brand, contact, WhatsApp numbers, fees, add-ons, starter packs,
   limits and storage keys. Every page reads window.CONFIG; edit
   values here only. All rates are SAMPLE figures.
   ============================================================ */
window.CONFIG = {
  brandName: 'Fanfold',
  tagline: 'Creators, fanned out for your brand.',
  refPrefix: 'IM',

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: '8801712000018',      /* brands: campaign briefs and questions */
  creatorWhatsapp: '8801712000018',     /* creators: applications */
  whatsappHello: 'Assalamu alaikum Fanfold, I have a question about a creator campaign.',

  phone: '01712-000018',
  phoneHref: '+8801712000018',
  email: 'hello@fanfold-creators.example',
  creatorEmail: 'creators@fanfold-creators.example',
  address: 'Level 5, Shapla Tower, Road 11, Banani, Dhaka 1213',
  hours: 'Sun–Thu · 10:00–19:00 (replies on WhatsApp)',

  social: { facebook: '#', instagram: '#', youtube: '#' },

  currency: '৳',
  numberLocale: 'en-IN',

  /* Marketplace fees. Creator rates pass through; the service fee is ours. */
  fees: {
    serviceRate: 0.10,   /* service fee on creator fees */
    bulkFrom: 5,         /* from this many creators (with at least one deliverable) … */
    bulkRate: 0.08,      /* … the service fee drops to this rate */
    vatRate: 0.15        /* VAT on the service fee and add-ons */
  },

  /* Campaign add-ons. type: pct (share of creator fees) · perCreator · flat */
  addons: [
    { id: 'usage', name: 'Paid-ads usage rights (30 days)', type: 'pct', rate: 0.20, note: '20% of creator fees', blurb: 'Run the creators\u2019 videos as your own ads for 30 days.' },
    { id: 'rush', name: 'Rush: go live within 5 days', type: 'pct', rate: 0.15, note: '15% of creator fees', blurb: 'Priority scheduling when creators can fit it in.' },
    { id: 'script', name: 'Script & brief writing', type: 'perCreator', price: 3000, note: '৳3,000 per creator', blurb: 'Our team writes a talking-points script for each creator.' },
    { id: 'ship', name: 'Product send-out & return', type: 'perCreator', price: 400, note: '৳400 per creator', blurb: 'We collect, deliver and return samples inside Bangladesh.' },
    { id: 'report', name: 'Campaign report', type: 'flat', price: 5000, note: '৳5,000 once', blurb: 'Reach and view screenshots collected into one PDF.' }
  ],

  /* Starter packs: a ready line-up the brief builder can start from. */
  packs: [
    {
      id: 'spark', name: 'Launch Spark', sticker: '5 × NANO',
      blurb: 'Five small, high-trust creators for a first product test or a new shop page.',
      lineup: [
        { creator: 'nusrat-rannaghor', items: { reel: 1, story: 1 } },
        { creator: 'mim-glow', items: { reel: 1, story: 1 } },
        { creator: 'farzana-nook', items: { reel: 1, story: 1 } },
        { creator: 'rakib-lol', items: { reel: 1 } },
        { creator: 'tanvir-pixel', items: { reel: 1 } }
      ],
      addons: []
    },
    {
      id: 'wave', name: 'Micro Wave', sticker: '4 × MICRO',
      blurb: 'Four beauty, fashion and fitness voices with scripts written for you. Good for Eid and winter drops.',
      lineup: [
        { creator: 'tasnim-drapes', items: { reel: 1, story: 1 } },
        { creator: 'jannat-skin', items: { reel: 1, story: 1 } },
        { creator: 'labiba-fit', items: { reel: 1, story: 1 } },
        { creator: 'nadia-corner', items: { post: 1, story: 1 } }
      ],
      addons: ['script']
    },
    {
      id: 'headliner', name: 'Headliner', sticker: '1 MACRO + 3',
      blurb: 'One big comedy voice for reach, three micro creators for trust, ads rights and a report.',
      lineup: [
        { creator: 'jamil-fun', items: { reel: 1 } },
        { creator: 'ruposhi-kitchen', items: { reel: 1 } },
        { creator: 'shuvo-gadget', items: { reel: 1 } },
        { creator: 'sabbir-skits', items: { reel: 1 } }
      ],
      addons: ['usage', 'report']
    }
  ],

  goals: ['Brand awareness', 'Product launch', 'Sales push', 'App installs', 'Event footfall'],
  categories: ['Food & beverage', 'Beauty & personal care', 'Fashion & clothing', 'Electronics & gadgets', 'Education & courses', 'Home & living', 'Travel & hotels', 'Health & fitness', 'Apps & services', 'Other'],

  rateBands: [
    { id: 'u5', label: 'Under ৳5,000', min: 0, max: 4999 },
    { id: '5-20', label: '৳5,000–20,000', min: 5000, max: 20000 },
    { id: '20-60', label: '৳20,000–60,000', min: 20001, max: 60000 },
    { id: '60p', label: 'Above ৳60,000', min: 60001, max: Infinity }
  ],

  limits: {
    maxCreators: 8,      /* creators in one brief */
    maxQty: 5,           /* of one deliverable per creator */
    leadDays: 3,         /* earliest campaign start: today + 3 */
    startWindowDays: 120,/* latest start: today + 120 */
    maxWeeks: 8,
    notesMax: 300,
    aboutMax: 240,
    newDays: 30,         /* "New on the board" */
    sentKept: 10,
    maxNiches: 3,
    minAudience: 1000
  },

  storageKeys: {
    theme: 'im.theme.v1',
    shortlist: 'im.shortlist.v1',
    brief: 'im.brief.v1',
    filters: 'im.filters.v1',
    sent: 'im.sent.v1',
    join: 'im.join.v1'
  }
};
