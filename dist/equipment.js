// Manufacturer specifications checked on this date; ownership/fit notes are user-confirmed.
export const verifiedOn = '2026-11-29';

export const equipment = [
  {
    id: 'ad300',
    name: 'Godox AD300Pro II',
    type: 'Battery monolight',
    output: '300 Ws at full output',
    zoom: 'No motorized zoom; reflector or modifier sets coverage',
    recycle: 'Published range: 0.01–1.5 s',
    range: '1/512–1/1; 0.1-stop adjustment',
    control: 'Built-in Godox X receiver; TTL, manual and HSS with a compatible transmitter',
    strengths: [
      'A useful default key light through either softbox.',
      '12 W modeling lamp with adjustable 2800–6000 K color temperature.',
      'Low manual output and fine adjustments help balance several lights.'
    ],
    limits: [
      '300 Ws is flash energy, not a guide number or a measured exposure at the face.',
      'Bowens modifiers need the appropriate bracket or adapter; the native mount is Godox.'
    ],
    sources: [
      { label: 'Godox: AD300Pro II specifications', url: 'https://godox.com/product-e/AD300ProII.html' }
    ]
  },
  {
    id: 'v100',
    name: 'Godox V100 N',
    type: 'Round-head Nikon speedlight',
    output: '100 Ws maximum in manual mode',
    zoom: '28–105 mm',
    recycle: 'Approx. 1.7 s with its battery',
    range: '1/256–1/1 in manual mode',
    control: 'Built-in Godox X sender/receiver; Nikon i-TTL, manual and HSS',
    strengths: [
      'AK-R1 magnetic attachments fit its head directly, leaving the SR adapter free.',
      'Can move between the 80 cm softbox, colored background and rim-light roles.',
      '2 W modeling lamp helps aim an accessory before taking a test photograph.'
    ],
    limits: [
      'The published 100 Ws maximum is specified for manual mode.',
      'A round head or small dome alone does not provide the softness of a close softbox.'
    ],
    sources: [
      { label: 'Godox: V100 specifications and accessories', url: 'https://www.godox.com/product-b/Flash/V100.html' }
    ]
  },
  {
    id: 'nikon',
    name: 'Nikon SB-5000',
    type: 'Rectangular-head Nikon speedlight',
    output: 'GN 34.5 m at 35 mm; GN 50 m at 105 mm (ISO 100, FX standard)',
    zoom: '24–200 mm FX; 14 mm with wide panel',
    recycle: 'Approx. 1.8 s with 2600 mAh NiMH; 2.6 s with alkaline AA cells',
    range: 'Local manual control: 1/256–1/1 in ⅓-stop steps',
    control: 'Nikon i-TTL and Auto FP; uses the XR in this Godox setup. Native Nikon radio is a separate system.',
    strengths: [
      'Faster published recycling than the Sigma with either listed battery type.',
      'Useful as softbox fill, background light, bare rim or an adapted snoot light.',
      'Local 1/256 minimum helps make a subtle nearby accent.'
    ],
    limits: [
      'The flash’s local power range does not guarantee that the XR exposes every setting remotely.',
      'Its published output advantage over the Sigma depends on zoom; neither wins at every setting.'
    ],
    sources: [
      { label: 'Nikon: SB-5000 specifications', url: 'https://www.nikonusa.com/p/sb-5000-af-speedlight/4815/overview' },
      { label: 'Nikon reference manual: C-5–C-7, E-31, H-25–H-27', url: 'https://download.nikonimglib.com/archive2/93dVb00nmrTX02Bc5E6323LWcP45/SB-5000RM_(En)01.pdf' }
    ]
  },
  {
    id: 'sigma',
    name: 'Sigma EF-530 DG SUPER NA-iTTL',
    type: 'Rectangular-head Nikon-version speedlight',
    output: 'GN 31 m at 35 mm; GN 53 m at 105 mm (ISO 100)',
    zoom: '24–105 mm; 17 mm with wide panel',
    recycle: 'Approx. 4 s with NiMH/NiCd; 6 s with alkaline AA cells',
    range: 'Nikon-version manual: 1/64–1/1 in ⅓-stop steps',
    control: 'Working firing arrangement confirmed by the owner. Native i-TTL, optical wireless and Auto FP capability does not establish those functions through the current trigger.',
    strengths: [
      'A confirmed fourth source for background, fill or an accent.',
      'Output ratings are close to the SB-5000 at matching zoom settings.',
      'The owner confirms the SR adapter fits, so the snoot can move onto this flash.'
    ],
    limits: [
      'Longer published recycling favors a low-output role when shooting quickly.',
      'The Nikon manual specifies 1/64 minimum; other mount versions and generic listings differ.',
      'Current remote power adjustment, TTL and HSS are not yet independently confirmed.'
    ],
    sources: [
      { label: 'Sigma: EF-530 DG SUPER specifications', url: 'https://www.sigma-global.com/en/accessories/ef-530-dg-super/' },
      { label: 'Sigma: official guide-number table', url: 'https://www.sigma-global.com/en/support/download/ef-530_dg_super_guidenumber_en.pdf' },
      { label: 'Sigma-authored Nikon manual, mirrored by Manuals.plus: pp. 17–23', url: 'https://manuals.plus/m/27be389ad1b861c7d645b1bdf46a1aae6d46ac6865486d3c00d5f99938b6c432.pdf' }
    ]
  }
];

// Bare-flash manufacturer ratings, full output, ISO 100, metres.
// Nikon uses FX format and its standard illumination pattern.
export const comparison = [
  { zoom: 35, nikon: 34.5, sigma: 31 },
  { zoom: 50, nikon: 40.5, sigma: 40 },
  { zoom: 105, nikon: 50, sigma: 53 }
];

export const technicalNotes = [
  {
    title: 'Read the output figures correctly',
    text: 'Watt-seconds describe flash energy. Guide numbers describe reach at a stated ISO and beam coverage. They cannot be placed on one power scale. Modifier, zoom, distance and diffusion determine the exposure you actually get.'
  },
  {
    title: 'Nikon and Sigma are close',
    text: 'At matching zoom, the published guide numbers imply about 0.31 stop more exposure from Nikon at 35 mm, almost no difference at 50 mm, and 0.17 stop more from Sigma at 105 mm. This is a calculation from ratings, not a laboratory comparison or a softbox test.'
  },
  {
    title: 'Assign roles by the photograph',
    text: 'Choose the flash for its modifier, coverage, recycle time and convenient controls. The SB-5000 need not always carry the snoot. Keep the Sigma’s proven firing method when moving it to a new role.'
  },
  {
    title: 'One adapter, several separate attachments',
    text: 'The owner confirms that the SR adapter fits both Nikon and Sigma. One adapter equips one rectangular head at a time. The V100 takes AK-R1 pieces directly, so its gel holder and grid can be used while the separate snoot is on the adapted Sigma or Nikon.'
  },
  {
    title: 'Flash labels are not a promise of radio groups',
    text: 'A, B, C and D identify the four sources in the layouts. They do not certify four independently controlled radio groups. Local flash specifications and the controls available through a particular receiver can differ.'
  },
  {
    title: 'Use settings as starting points',
    text: 'TTL compensation values are not measured key-to-fill ratios. For repeatable studio work, establish the key, add fill, then add rim and background separately. Judge each contribution with test photographs or a flash meter.'
  },
  {
    title: 'What the diagrams show',
    text: 'The studio plan shows schematic positions, aiming and modifiers. The portrait renderer demonstrates relative lighting; neither predicts measured exposure, exact reflections, precise beam edges or flash duration. Four active sources also require four suitable supports.'
  },
  {
    title: 'Sources checked',
    text: 'Manufacturer pages and manuals were checked on 2026-11-29. Recycling figures are published estimates under different battery conditions, not guaranteed shot intervals. The Sigma data assumes the EF-530 DG SUPER Nikon NA-iTTL version.'
  }
];
