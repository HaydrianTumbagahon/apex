import { circuits } from './circuitsLive.js';
import { wheelStops } from './wheelStops.js';

export const story = [
  {
    id: 'hero',
    vh: 150,
    side: 'left',
    exit: true,
    title: 'Apex',
    body: 'Learn Formula 1 through the 2026 Red Bull RB22, from its parts to the paddock.',
  },

  {
    id: 'what-is-f1',
    vh: 580,
    layout: 'read',
    solid: true,
    dim: 0,
    chapter: 'Formula 1',
    title: 'What is Formula 1?',
    body: 'Formula 1 stands at the absolute summit of international single-seater open-wheel motor racing.',
    blocks: [
      {
        h: 'The top of motorsport',
        p: [
          'Formula 1 stands at the absolute summit of international single-seater open-wheel motor racing. It is the category where the world’s fastest purpose-built racing cars, the most skilled drivers, and the most advanced engineering teams compete under the strictest regulations.',
          'Governed by the Fédération Internationale de l’Automobile (FIA), Formula 1 has run continuously since 1950 and has evolved from relatively simple front-engined machines into today’s highly sophisticated hybrid prototypes.',
        ],
      },
      {
        h: 'The 2026 car',
        p: [
          'An F1 car is an open-wheel, open-cockpit, mid-engined, rear-wheel-drive racing car designed solely for the track. In 2026 the cars are lighter, shorter and narrower than the previous generation, yet they still produce well over 1,000 horsepower at peak hybrid deployment and generate extreme aerodynamic downforce.',
        ],
        stats: [
          { label: 'Peak power', value: '1,000+ hp' },
          { label: 'Driver forces', value: '>5 g' },
        ],
      },
      {
        h: 'Speed and braking',
        p: [
          'Drivers experience lateral and longitudinal forces exceeding 5 g. Top speeds regularly exceed 330 km/h on the longest straights, while braking distances from those speeds are astonishingly short thanks to carbon-carbon brakes and energy recovery systems.',
        ],
        stats: [
          { label: 'Top speeds', value: '>330 km/h' },
          { label: 'Driver forces', value: '>5 g' },
        ],
      },
      {
        h: 'Engineering and strategy',
        p: [
          'What truly separates Formula 1 from every other form of motorsport is the combination of pure racing, technological intensity, strategic complexity and global scale. Teams design and build almost every major component of the car themselves within a tightly controlled set of technical rules. The result is a continuous arms race in aerodynamics, materials science, power-unit efficiency and electronics.',
        ],
      },
    ],
  },

  {
    id: 'rules',
    vh: 1530,
    layout: 'read',
    solid: true,
    dim: 0,
    chapter: 'Rules and regulations',
    title: 'The rules of the sport',
    body: 'Formula 1 is governed by two complementary sets of regulations published by the FIA: the Sporting Regulations (how the competition is run) and the Technical Regulations (how the cars must be designed and built). Together they form one of the most detailed rule books in any sport.',
    blocks: [
      {
        h: 'Two rulebooks',
        p: [
          'The Sporting Regulations cover race procedures, qualifying formats, points scoring, penalties, safety car protocols, parc fermé rules, and the conduct of teams and drivers. The Technical Regulations define every aspect of the car’s design — dimensions, weight, aerodynamics, power unit, safety structures, materials and measurement procedures. Both documents are updated regularly and are enforced by FIA stewards and technical delegates at every event.',
        ],
      },
      {
        h: 'Scoring',
        p: [
          'Points are awarded to the top ten finishers: 25 for first, 18 for second, 15 for third, then 12, 10, 8, 6, 4, 2 and 1. An extra point is available for the fastest race lap provided the driver finishes in the top ten. Sprint races award fewer points. The Drivers’ and Constructors’ Championships are decided by the cumulative totals at the end of the season.',
        ],
        stats: [
          { label: 'Points for a win', value: '25' },
          { label: 'Scoring positions', value: '10' },
        ],
      },
      {
        h: 'Race distance',
        p: [
          'The standard race distance is a minimum of 305 kilometres. The exception is the Monaco Grand Prix, which is run to a minimum of 260 kilometres because of the short length of the circuit. A race may not exceed two hours of running time (extended to three hours if the race is suspended by a red flag).',
        ],
        stats: [
          { label: 'Minimum distance', value: '305 km' },
          { label: 'At Monaco', value: '260 km' },
        ],
      },
      {
        h: 'Qualifying',
        p: [
          'Qualifying uses a three-part knockout format. Q1 lasts 18 minutes and eliminates the slowest drivers. Q2 lasts 15 minutes and eliminates further cars. Q3 lasts 13 minutes and determines the top-ten starting order and pole position.',
        ],
        stats: [
          { label: 'Q1', value: '18 min' },
          { label: 'Q2', value: '15 min' },
          { label: 'Q3', value: '13 min' },
        ],
      },
      {
        h: 'The 107% rule',
        p: [
          'Any driver who fails to set a time within 107 % of the fastest Q1 time may be prevented from starting unless the stewards grant permission.',
        ],
        stats: [{ label: 'Q1 time threshold', value: '107%' }],
      },
      {
        h: 'Tyres',
        p: [
          'Pirelli is the sole tyre supplier. Dry compounds are designated by hardness (typically C1 to C5, with softer compounds offering more grip but shorter life). Intermediate and full-wet tyres are available for wet conditions. In a dry race teams must use at least two different dry compounds, which effectively mandates at least one pit stop. Tyre allocation, usage and temperature windows are tightly regulated.',
        ],
      },
      {
        h: 'Safety',
        p: [
          'Modern F1 safety standards include the titanium Halo structure above the cockpit, extensive front and side impact structures, the HANS device, multi-layer fire-resistant clothing, continuous medical monitoring, and rigorous crash testing of the survival cell. Track safety has also improved dramatically through better barriers, runoff areas and medical response.',
        ],
      },
      {
        h: 'The cost cap',
        p: [
          'A cost (budget) cap limits the amount teams may spend on the chassis and related activities. In 2026 the figure stood at approximately $215 million for the car side, with a separate power-unit cost cap. The aim is to prevent unlimited spending by the richest teams and to improve competitive balance.',
        ],
        stats: [{ label: 'Car-side cost cap, 2026', value: '$215 million' }],
      },
      {
        h: 'Power-unit limits',
        p: [
          'Each driver is limited in the number of power-unit elements that may be used without penalty in a season. In 2026 the typical allocation was four internal combustion engines, four turbochargers and four exhaust systems.',
        ],
        stats: [
          {
            label: 'Engines / turbochargers / exhaust systems',
            value: '4 each',
          },
        ],
      },
      {
        h: 'Electrical-unit allocation',
        p: [
          'The typical allocation also included three MGU-K units, three energy stores, three control electronics units, and six sets of ancillary components. Exceeding any of these limits results in grid-place penalties.',
        ],
        stats: [
          {
            label: 'MGU-K / energy stores / control electronics',
            value: '3 each',
          },
          { label: 'Ancillary components', value: '6 sets' },
        ],
      },
      {
        h: 'The 2026 technical rules',
        p: [
          'The 2026 regulations introduced the “Sustainable Power Era.” Key changes included the removal of the MGU-H, a substantial increase in MGU-K power to 350 kW, and a move toward a roughly 50/50 power split between combustion and electric sources.',
        ],
        stats: [
          { label: 'MGU-K output', value: '350 kW' },
          { label: 'Power split', value: 'About 50/50' },
        ],
      },
      {
        h: 'Fuel and active aerodynamics',
        p: [
          'The 2026 changes also include 100 % advanced sustainable fuel, lighter and more compact cars, and active aerodynamics (movable front and rear wing elements) in place of the previous DRS system.',
        ],
      },
      {
        h: 'Operations',
        p: [
          'Teams operate under strict working-hour and curfew rules for personnel. Radio communications are monitored. After qualifying, parc fermé rules largely freeze the car’s mechanical and aerodynamic setup until the race. Major changes require permission and may incur penalties. All teams must follow the same safety, medical and media protocols.',
        ],
      },
    ],
  },

  {
    id: 'size',
    vh: 220,
    side: 'right',
    chapter: 'Size and weight',
    title: 'Overall car',
    body: 'The 2026 regulations set maximum dimensions and minimum weight for every car.',
    stats: [
      { label: 'Max width', value: '1,900 mm' },
      { label: 'Max wheelbase', value: '3,400 mm' },
      { label: 'Max height', value: 'About 950 mm' },
      { label: 'Typical length', value: 'About 5,500 mm' },
    ],
    facts: [
      'Maximum height is measured from the reference plane.',
      'Typical length is not a hard maximum; wheelbase and overhang limits constrain it.',
    ],
  },
  {
    id: 'weight',
    vh: 190,
    side: 'right',
    cont: true,
    chapter: 'Size and weight',
    title: 'Minimum weight',
    body: 'Minimum weight is measured with the car and driver, dry-weather tyres, and no fuel.',
    stats: [{ label: 'Minimum weight', value: '768 kg' }],
  },

  {
    id: 'wheels',
    vh: 220,
    side: 'left',
    chapter: 'Wheels and tyres',
    title: 'Wheels and tyres',
    body: '18-inch rims are retained. Front tyres are about 25 mm narrower and rear tyres about 30 mm narrower than the previous generation. Diameter is roughly 705–710 mm.',
    stats: [
      { label: 'Rim diameter', value: '18 in' },
      { label: 'Front tyre width', value: 'About 25 mm narrower' },
      { label: 'Rear tyre width', value: 'About 30 mm narrower' },
      { label: 'Tyre diameter', value: '705–710 mm' },
      { label: 'Dry tyre weight', value: 'About 9–11 kg' },
    ],
  },
  {
    id: 'compounds',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Wheels and tyres',
    title: 'Tyre compounds and conditions',
    body: 'Dry compounds range from hardest C1 to softest C5. Softer compounds offer more grip but shorter life. Intermediate and full-wet tyres are also supplied.',
    facts: [
      'Dry tyre compounds: C1, C2, C3, C4 and C5, from hardest to softest.',
      'Intermediate and full-wet tyres are available for wet conditions.',
    ],
    chips: [
      { name: 'Soft', note: 'More grip, shorter life', color: '#d7261e' },
      { name: 'Medium', note: 'Dry compound', color: '#f2c200' },
      { name: 'Hard', note: 'Dry compound', color: '#f2f2f2' },
      {
        name: 'Intermediate',
        note: 'Wet conditions',
        color: '#1f9d4a',
      },
      { name: 'Full wet', note: 'Wet conditions', color: '#1f5fd1' },
    ],
  },
  {
    id: 'tyre-rules',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Wheels and tyres',
    title: 'Tyre regulations',
    body: 'Pirelli is the sole tyre supplier. In a dry race teams must use at least two different dry compounds, which effectively mandates at least one pit stop. Tyre allocation, usage and temperature windows are tightly regulated.',
    facts: [
      'Dry compounds are designated by hardness from C1 to C5.',
      'Intermediate and full-wet tyres are available for wet conditions.',
    ],
  },

  {
    id: 'suspension',
    vh: 220,
    side: 'right',
    chapter: 'Suspension and brakes',
    title: 'Suspension',
    body: 'Suspension systems are multi-link, typically pull-rod at the front and push-rod at the rear, with team-specific variations. They keep the tyre contact patch optimised while controlling ride height and the aerodynamic platform under extreme loads.',
    facts: ['Teams may use different suspension configurations.'],
  },
  {
    id: 'brakes',
    vh: 190,
    side: 'right',
    cont: true,
    chapter: 'Suspension and brakes',
    title: 'Brakes',
    body: 'Formula 1 cars use carbon-carbon discs and pads. Operating temperatures routinely exceed 1,000 °C.',
    facts: [
      'Rear brakes are brake-by-wire so friction braking can be coordinated with MGU-K energy recovery. Brake bias is adjustable from the steering wheel.',
    ],
  },

  {
    id: 'front-wing',
    vh: 220,
    side: 'left',
    chapter: 'Aerodynamics',
    title: 'Aerodynamics',
    body: 'The aerodynamic package includes the front wing, floor and underbody, sidepods, engine cover, rear wing and diffuser. The floor and underbody are the primary source of downforce.',
    stats: [{ label: 'Maximum front-wing width', value: '1,800 mm' }],
  },
  {
    id: 'active-aero',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Aerodynamics',
    title: 'Active aerodynamics',
    body: 'The 2026 active aerodynamic elements are movable front and rear wing sections that change configuration between high-downforce and low-drag modes in designated zones, replacing the previous DRS system.',
  },
  {
    id: 'floor',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Aerodynamics',
    title: 'Floor and underbody',
    body: 'The floor and underbody are the primary source of downforce. The diffuser is part of the aerodynamic package.',
    facts: [
      'Sidepods and the engine cover are also part of the aerodynamic bodywork.',
    ],
  },
  {
    id: 'rear-wing',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Aerodynamics',
    title: 'Rear wing',
    body: 'The rear wing is a key element of the aerodynamic package and can change configuration through the 2026 active-aero system.',
    stats: [{ label: 'Maximum rear-wing width', value: '1,500 mm' }],
  },
  {
    id: 'cooling',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Aerodynamics',
    title: 'Cooling',
    body: 'Cooling ducts and bodywork are carefully shaped to manage airflow for both aerodynamic performance and power-unit cooling.',
  },

  {
    id: 'cockpit',
    vh: 220,
    side: 'right',
    chapter: 'Chassis and safety',
    title: 'Survival cell and chassis',
    body: 'The carbon-fibre monocoque is the central safety structure, known as the survival cell, and protects the driver.',
    facts: [
      'The car’s structures and materials must comply with technical regulations and safety performance requirements.',
    ],
  },
  {
    id: 'halo',
    vh: 190,
    side: 'right',
    cont: true,
    chapter: 'Chassis and safety',
    title: 'Halo and protection',
    body: 'The titanium Halo sits above the cockpit. Front and rear impact structures absorb energy in crashes, and the survival cell undergoes rigorous crash testing.',
    facts: [
      'Other safety measures include the HANS device, fire-resistant clothing and continuous medical monitoring.',
      'Track safety includes barriers, runoff areas and medical response.',
    ],
  },

  {
    id: 'power',
    vh: 220,
    side: 'left',
    chapter: 'Power unit',
    title: 'Power unit',
    body: 'The internal combustion engine is a 1.6-litre turbocharged V6 with a maximum speed of 15,000 rpm and approximately 400 kW (about 540 hp).',
    stats: [
      { label: 'Engine', value: '1.6 L turbo V6' },
      { label: 'Maximum revs', value: '15,000 rpm' },
      { label: 'Engine output', value: 'About 400 kW' },
      { label: 'Engine output', value: 'About 540 hp' },
    ],
  },
  {
    id: 'dm01',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Power unit',
    title: 'The Red Bull Ford DM01',
    body: 'Mercedes, Ferrari, Red Bull Ford, Honda and Audi supply power units, all of which must conform to the same regulations. The RB22 uses the Red Bull Ford DM01.',
    facts: ['The Red Bull RB22 uses the Red Bull Ford DM01 power unit.'],
  },
  {
    id: 'mgu-k',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Power unit',
    title: 'Electric power and energy',
    body: 'The MGU-K produces up to 350 kW. Combined peak output exceeds 1,000 hp when the electric system is fully deploying.',
    stats: [
      { label: 'MGU-K output', value: '350 kW' },
      { label: 'Combined peak output', value: 'Over 1,000 hp' },
      { label: 'Energy recovered per lap', value: '8.5–9 MJ' },
      { label: 'Battery usable delta state of charge', value: '4 MJ' },
    ],
    facts: [
      'Fuel is 100% advanced sustainable fuel; energy flow is limited rather than pure mass flow.',
    ],
  },
  {
    id: 'gearbox',
    vh: 190,
    side: 'left',
    cont: true,
    chapter: 'Power unit',
    title: 'Gearbox',
    body: 'The gearbox is an 8-speed seamless-shift sequential unit with reverse.',
  },

  {
    id: 'steering',
    vh: 3600,
    layout: 'wheel',
    solid: true,
    dim: 0,
    chapter: 'Steering wheel',
    title: 'A control centre in carbon fibre',
    body: 'The removable steering wheel has an LCD display, LED shift lights, rotary dials and numerous buttons. Exact layouts vary by team and driver. The Mercedes wheels of that era feature clearly labelled rotaries for strategy, differential and hybrid settings, with high-use buttons positioned for thumb operation.',
    stops: wheelStops,
  },

  {
    id: 'teams',
    vh: 570,
    layout: 'teams',
    solid: true,
    dim: 0,
    chapter: '2026 grid',
    title: '2026 teams and drivers',
    body: 'Select a team to open it.',
  },

  {
    id: 'tracks',
    vh: 2820,
    layout: 'tracks',
    solid: true,
    dim: 0,
    transition: 'rl',
    chapter: 'Circuits',
    title: 'The circuits',
    body: 'A season crosses five continents, from permanent circuits to temporary street tracks.',
    tracks: circuits,
  },

  {
    id: 'weekend',
    vh: 1410,
    layout: 'timeline',
    tall: true,
    solid: true,
    dim: 0,
    chapter: 'Race weekend',
    title: 'How a race weekend runs',
    body: 'A standard race weekend runs Friday to Sunday. After qualifying, parc fermé rules restrict major changes to the car until the race. Pit stops, tyre strategy, energy management and safety-car periods all form part of the tactical battle.',
    events: [
      {
        k: 'Friday',
        t: 'Practice',
        d: 'Free Practice 1 and Free Practice 2, each approximately 60 minutes. Teams focus on setup, aerodynamic correlation, tyre evaluation and long-run pace.',
      },
      {
        k: 'Saturday',
        t: 'Qualifying',
        d: 'Free Practice 3 is followed by Qualifying: Q1 lasts 18 minutes, Q2 lasts 15 minutes and Q3 lasts 13 minutes.',
      },
      {
        k: 'Sunday',
        t: 'The Grand Prix',
        d: 'The drivers’ parade, formation lap and standing start lead into a Grand Prix of approximately 305 km, or 260 km at Monaco.',
      },
      {
        k: 'Sprint weekends',
        t: 'Compressed',
        d: 'Sprint weekends have one practice session, Sprint Qualifying and a short Sprint race awarding points on Saturday, followed by the main Grand Prix on Sunday.',
      },
    ],
  },

  {
    id: 'end',
    vh: 250,
    layout: 'footer',
    side: 'left',
    chapter: 'Apex',
    title: 'Apex',
    body: 'Learn Formula 1 through the 2026 Red Bull RB22.',
  },
];

export const credit = '';
