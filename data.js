// LOAMY — Asset sheets, garments, tote/hangers, and looks data

window.LOAMY_DATA = (() => {
  const SHEETS = {
    ga: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130948_bc466fe1-ce2e-430e-bf6e-50381327a43b.png&w=3504&q=85',
      halfUrl: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130948_bc466fe1-ce2e-430e-bf6e-50381327a43b.png&w=1752&q=85',
      w: 3504,
      h: 2336,
      halfScale: 0.5
    },
    gb: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130951_8ce94d2a-18ee-46af-b287-38478a7e0a47.png&w=3504&q=85',
      halfUrl: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130951_8ce94d2a-18ee-46af-b287-38478a7e0a47.png&w=1752&q=85',
      w: 3504,
      h: 2336,
      halfScale: 0.5
    },
    ba: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131118_991d8284-5a8b-425d-b3de-e01161e9d6a3.png&w=3504&q=85',
      halfUrl: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131118_991d8284-5a8b-425d-b3de-e01161e9d6a3.png&w=1752&q=85',
      w: 3504,
      h: 2336,
      halfScale: 0.5
    },
    bb: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131121_da210fad-d671-484e-a3e2-4f6f6b40cdf6.png&w=3504&q=85',
      halfUrl: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131121_da210fad-d671-484e-a3e2-4f6f6b40cdf6.png&w=1752&q=85',
      w: 3504,
      h: 2336,
      halfScale: 0.5
    },
    fa: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130943_493674f4-44d7-4a74-9681-2cf6f90a336c.png&w=2048&q=85',
      w: 2048,
      h: 1360
    },
    fb: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130945_2fe530c0-6270-422e-b44b-fc133544ac65.png&w=2048&q=85',
      w: 2048,
      h: 1360
    },
    ka: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131106_caf99e42-7b0a-4b59-a16f-b3921929965c.png&w=2048&q=85',
      w: 2048,
      h: 1360
    },
    kb: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131114_7cec8160-de6c-4427-887c-ced10275c8ca.png&w=2048&q=85',
      w: 2048,
      h: 1360
    },
    to: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_130958_05ee5ac8-a91c-4e8d-8da1-49886d208b35.png&w=2048&q=85',
      w: 2048,
      h: 1360
    },
    bu: {
      url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261225_131128_9b5c56dd-1939-4ae5-b02c-48a090535321.png&w=2048&q=85',
      w: 2048,
      h: 1360
    }
  };

  const TOTE_BOX = [72, 16, 976, 1324];
  const WOOD_HANGER_BOX = [1092, 128, 1976, 660];
  const CLIP_HANGER_BOX = [1124, 820, 1944, 1240];

  const BUNCH_BOXES = [
    [12, 124, 504, 420],
    [520, 120, 1016, 416],
    [1032, 124, 1528, 416],
    [1544, 120, 2036, 428],
    [12, 560, 504, 852],
    [524, 588, 1012, 856],
    [1032, 556, 1524, 852],
    [1544, 572, 2040, 852],
    [12, 1020, 504, 1280],
    [524, 988, 1016, 1280],
    [1032, 996, 1528, 1280],
    [1544, 1028, 2036, 1284]
  ];

  const GARMENTS = [
    {
      id: 1,
      name: 'Chore Coat',
      category: 'Coats',
      price: '€290',
      composition: '100% cotton',
      sizes: ['XS', 'S', 'M', 'L'],
      selectedSize: 'M',
      materialLines: ['Olive cotton canvas, roomy cut,', 'three patch pockets, horn buttons'],
      textLines: ['A hardwearing coat for wet mornings,', 'in a canvas that softens with use.'],
      shortText: 'Durable cotton canvas. Roomy fit, working pockets.',
      railHeight: 252,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [196, 44, 972, 1080],
      backBox: [192, 28, 968, 1080],
      clip: { type: 'neck', left: 191, right: 268, sideLow: 108, centre: 92 },
      bunchBox: BUNCH_BOXES[0]
    },
    {
      id: 2,
      name: 'Clay Overshirt',
      category: 'Shirts',
      price: '€165',
      composition: '100% cotton',
      sizes: ['S', 'M', 'L', 'XL'],
      selectedSize: 'M',
      materialLines: ['Brushed cotton twill, straight cut,', 'chest pocket, curved hem'],
      textLines: ['An easy layer for cool evenings,', 'dyed the colour of a flowerpot.'],
      shortText: 'Brushed cotton twill. Straight cut, curved hem.',
      railHeight: 252,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [1388, 44, 2112, 1080],
      backBox: [1376, 28, 2124, 1092],
      clip: { type: 'neck', left: 191, right: 270, sideLow: 117, centre: 96 },
      bunchBox: BUNCH_BOXES[1]
    },
    {
      id: 3,
      name: 'Allotment Dungaree',
      category: 'Dungarees',
      price: '€245',
      composition: '100% cotton',
      sizes: ['XS', 'S', 'M', 'L'],
      selectedSize: 'M',
      materialLines: ['Washed denim twill, relaxed cut,', 'utility pockets, adjustable straps'],
      textLines: ['A hardwearing dungaree for garden work,', 'in a washed denim that softens with use.'],
      shortText: 'Washed denim twill. Relaxed, with utility pockets.',
      railHeight: 405,
      tall: true,
      hangerType: 'wood',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [2736, 20, 3104, 1128],
      backBox: [2728, 12, 3112, 1132],
      clip: {
        type: 'polygon',
        points: [
          [88, 167], [121, 152], [152, 230], [183, 300], [273, 300], [300, 235],
          [333, 152], [367, 165], [362, 215], [330, 300], [460, 300], [460, 1385],
          [0, 1385], [0, 300], [122, 300], [98, 215]
        ]
      },
      bunchBox: BUNCH_BOXES[2]
    },
    {
      id: 4,
      name: 'Bench Apron',
      category: 'Aprons',
      price: '€95',
      composition: '100% cotton',
      sizes: ['ONE', 'TALL'],
      selectedSize: 'ONE',
      materialLines: ['Heavy cream canvas, leather strap,', 'two deep pockets, long ties'],
      textLines: ['A long apron for potting and pruning,', 'with room for twine and a trowel.'],
      shortText: 'Heavy cream canvas. Leather strap, deep pockets.',
      railHeight: 330,
      tall: true,
      hangerType: 'wood',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [360, 1200, 812, 2296],
      backBox: [352, 1196, 816, 2300],
      clip: {
        type: 'polygon',
        points: [
          [0, 300], [20, 270], [60, 225], [135, 232], [140, 200], [175, 138],
          [181, 165], [163, 268], [306, 268], [306, 225], [287, 140], [318, 185],
          [342, 270], [460, 300], [460, 1116], [0, 1116]
        ]
      },
      bunchBox: BUNCH_BOXES[3]
    },
    {
      id: 5,
      name: 'Striped Shirt',
      category: 'Shirts',
      price: '€115',
      composition: '100% cotton',
      sizes: ['XS', 'S', 'M', 'L'],
      selectedSize: 'S',
      materialLines: ['Striped cotton poplin, easy cut,', 'button-down collar, one pocket'],
      textLines: ['A light shirt for hot greenhouses,', 'cut long enough to stay tucked in.'],
      shortText: 'Cotton poplin. Breathable, easy movement.',
      railHeight: 257,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [1388, 1204, 2116, 2276],
      backBox: [1384, 1196, 2116, 2284],
      clip: { type: 'neck', left: 187, right: 271, sideLow: 118, centre: 90 },
      bunchBox: BUNCH_BOXES[4]
    },
    {
      id: 6,
      name: 'Moss Trouser',
      category: 'Trousers',
      price: '€185',
      composition: '100% cotton',
      sizes: ['34', '36', '38', '40'],
      selectedSize: '38',
      materialLines: ['Dense cotton drill, wide leg,', 'double pleats, side pockets'],
      textLines: ['A wide trouser that bends when you do,', 'pleated at the waist for easy kneeling.'],
      shortText: 'Dense cotton drill. Pleated, with a wide leg.',
      railHeight: 345,
      tall: true,
      hangerType: 'clip',
      frontSheet: 'ga',
      backSheet: 'ba',
      frontBox: [2664, 1180, 3176, 2296],
      backBox: [2656, 1176, 3184, 2300],
      clip: { type: 'flat', y: 113 },
      bunchBox: BUNCH_BOXES[5]
    },
    {
      id: 7,
      name: 'Quilted Vest',
      category: 'Vests',
      price: '€175',
      composition: 'Cotton, wool fill',
      sizes: ['XS', 'S', 'M', 'L'],
      selectedSize: 'S',
      materialLines: ['Diamond quilted cotton, light fill,', 'corduroy binding, two pockets'],
      textLines: ['A warm layer that leaves arms free,', 'for digging on a frosty morning.'],
      shortText: 'Diamond quilted cotton. Light, with a warm fill.',
      railHeight: 232,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [392, 20, 1020, 1056],
      backBox: [388, 20, 1020, 1056],
      clip: { type: 'neck', left: 165, right: 297, sideLow: 150, centre: 116 },
      bunchBox: BUNCH_BOXES[6]
    },
    {
      id: 8,
      name: 'Cream Jumper',
      category: 'Knitwear',
      price: '€160',
      composition: '100% lambswool',
      sizes: ['S', 'M', 'L', 'XL'],
      selectedSize: 'M',
      materialLines: ['Undyed lambswool, relaxed cut,', 'ribbed collar, cuffs and hem'],
      textLines: ['A soft jumper in its natural colour,', 'knitted thick enough for March.'],
      shortText: 'Undyed lambswool. Relaxed, with ribbed cuffs.',
      railHeight: 254,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [1360, 20, 2136, 1072],
      backBox: [1360, 20, 2144, 1068],
      clip: { type: 'neck', left: 183, right: 280, sideLow: 117, centre: 93 },
      bunchBox: BUNCH_BOXES[7]
    },
    {
      id: 9,
      name: 'Canvas Trouser',
      category: 'Trousers',
      price: '€195',
      composition: '100% cotton',
      sizes: ['34', '36', '38', '40'],
      selectedSize: '38',
      materialLines: ['Sturdy cotton canvas, wide leg,', 'front pleats, turn-up length'],
      textLines: ['A sturdy trouser for muddy borders,', 'long enough to turn up twice.'],
      shortText: 'Sturdy cotton canvas. Relaxed, wide leg.',
      railHeight: 340,
      tall: true,
      hangerType: 'clip',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [2540, 28, 3068, 1120],
      backBox: [2532, 20, 3072, 1124],
      clip: { type: 'flat', y: 121 },
      bunchBox: BUNCH_BOXES[8]
    },
    {
      id: 10,
      name: 'Field Jacket',
      category: 'Coats',
      price: '€320',
      composition: 'Waxed cotton',
      sizes: ['S', 'M', 'L', 'XL'],
      selectedSize: 'M',
      materialLines: ['Waxed navy cotton, corduroy collar,', 'four flap pockets, storm cuffs'],
      textLines: ['A waxed jacket for all-day drizzle,', 'and it gets better every season.'],
      shortText: 'Waxed navy cotton. Four pockets, cord collar.',
      railHeight: 264,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [232, 1156, 1152, 2244],
      backBox: [236, 1148, 1156, 2244],
      clip: { type: 'neck', left: 203, right: 266, sideLow: 92, centre: 78 },
      bunchBox: BUNCH_BOXES[9]
    },
    {
      id: 11,
      name: 'Ochre Cardigan',
      category: 'Knitwear',
      price: '€210',
      composition: '100% lambswool',
      sizes: ['XS', 'S', 'M', 'L'],
      selectedSize: 'M',
      materialLines: ['Chunky lambswool rib, easy cut,', 'two pockets, horn buttons'],
      textLines: ['A chunky cardigan for the last light,', 'with pockets for seed packets.'],
      shortText: 'Chunky lambswool rib. Easy, with two pockets.',
      railHeight: 260,
      tall: false,
      hangerType: 'wood',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [1336, 1156, 2160, 2232],
      backBox: [1328, 1148, 2168, 2232],
      clip: { type: 'neck', left: 183, right: 276, sideLow: 118, centre: 92 },
      bunchBox: BUNCH_BOXES[10]
    },
    {
      id: 12,
      name: 'Kneeler Trouser',
      category: 'Trousers',
      price: '€190',
      composition: 'Cotton moleskin',
      sizes: ['30', '32', '34', '36'],
      selectedSize: '32',
      materialLines: ['Charcoal moleskin, straight leg,', 'patch pockets, doubled knees'],
      textLines: ['A tough trouser with doubled knees,', 'made for time spent on the ground.'],
      shortText: 'Charcoal moleskin. Straight, with doubled knees.',
      railHeight: 350,
      tall: true,
      hangerType: 'clip',
      frontSheet: 'gb',
      backSheet: 'bb',
      frontBox: [2544, 1156, 3068, 2296],
      backBox: [2540, 1148, 3072, 2296],
      clip: { type: 'flat', y: 119 },
      bunchBox: BUNCH_BOXES[11]
    }
  ];

  // Six walking looks (verified against fa/fb/ka/kb sheets)
  const LOOKS = [
    {
      id: 1,
      pronoun: 'HER',
      countLabel: 'THREE PIECES',
      pieceIds: [1, 5, 9],
      frontSheet: 'fa',
      backSheet: 'ka',
      frontBox: [64, 32, 642, 1326],
      backBox: [136, 22, 728, 1336],
      footOffset: 0.56
    },
    {
      id: 2,
      pronoun: 'HIM',
      countLabel: 'TWO PIECES',
      pieceIds: [8, 3],
      frontSheet: 'fa',
      backSheet: 'ka',
      frontBox: [788, 30, 1258, 1322],
      backBox: [776, 20, 1248, 1336],
      footOffset: 0.50
    },
    {
      id: 3,
      pronoun: 'HIM',
      countLabel: 'TWO PIECES',
      pieceIds: [2, 4],
      frontSheet: 'fa',
      backSheet: 'ka',
      frontBox: [1404, 48, 1924, 1322],
      backBox: [1378, 26, 1900, 1336],
      footOffset: 0.50
    },
    {
      id: 4,
      pronoun: 'HER',
      countLabel: 'THREE PIECES',
      pieceIds: [7, 8, 6],
      frontSheet: 'fb',
      backSheet: 'kb',
      frontBox: [44, 10, 616, 1346],
      backBox: [126, 10, 676, 1346],
      footOffset: 0.54
    },
    {
      id: 5,
      pronoun: 'HIM',
      countLabel: 'THREE PIECES',
      pieceIds: [10, 8, 12],
      frontSheet: 'fb',
      backSheet: 'kb',
      frontBox: [744, 4, 1280, 1346],
      backBox: [738, 4, 1292, 1346],
      footOffset: 0.52
    },
    {
      id: 6,
      pronoun: 'HER',
      countLabel: 'THREE PIECES',
      pieceIds: [11, 5, 6],
      frontSheet: 'fb',
      backSheet: 'kb',
      frontBox: [1434, 24, 1938, 1346],
      backBox: [1404, 20, 1924, 1344],
      footOffset: 0.50
    }
  ];

  return {
    SHEETS,
    TOTE_BOX,
    WOOD_HANGER_BOX,
    CLIP_HANGER_BOX,
    BUNCH_BOXES,
    GARMENTS,
    LOOKS
  };
})();
