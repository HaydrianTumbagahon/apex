export const story = [
  {
    id: 'hero',
    vh: 260,
    side: 'left',
    title: 'Anatomy of an F1 car',
    body: 'Click the car to turn it yourself. Scroll to see how it is built.',
  },

  {
    id: 'what-is-f1',
    vh: 280,
    side: 'right',
    title: 'The top class of single-seater racing',
    body: 'Formula 1 is run by the FIA and has crowned a champion every year since 1950. Each car is a purpose-built prototype: open wheels, open cockpit, a hybrid engine behind the driver and rear-wheel drive.',
    stats: [
      { label: 'First championship', value: '1950' },
      { label: 'Grands Prix a season', value: '22–24' },
      { label: 'Peak power', value: '1,000+ hp' },
      { label: 'Minimum weight', value: '768 kg' },
    ],
    facts: [
      "Two titles are decided every year: the Drivers' and the Constructors' championship.",
      'Downforce pushes the car into the track, so it corners at forces a road car cannot reach.',
    ],
  },

  {
    id: 'size',
    vh: 260,
    side: 'left',
    title: 'Smaller by rule',
    body: 'For 2026 the FIA cut the maximum wheelbase by 200 mm and the car width by 100 mm. Minimum weight dropped from 800 kg to 768 kg.',
    stats: [
      { label: 'Max wheelbase', value: '3,400 mm' },
      { label: 'Width', value: '1,900 mm' },
      { label: 'Min. weight', value: '768 kg' },
    ],
  },

  {
    id: 'wheels',
    vh: 320,
    side: 'right',
    title: 'Same rim, smaller tyre',
    body: 'Rims stay at 18 inches. The 2026 Pirelli tyres are narrower and slightly smaller in diameter than before.',
    stats: [
      { label: 'Rim', value: '18 in' },
      { label: 'Front tyre', value: 'Ø 705 · R 352.5 · W 280 mm' },
      { label: 'Rear tyre', value: 'Ø 710 · R 355 · W 375 mm' },
    ],
    facts: [
      'Pirelli is the only tyre supplier.',
      'In a dry race every driver must use at least two different dry compounds, which means at least one pit stop.',
      'Soft, medium and hard slicks cover dry tracks. Intermediates and full wets handle rain.',
      'Each compound grips best inside a narrow temperature window.',
    ],
  },

  {
    id: 'suspension',
    vh: 260,
    side: 'left',
    title: 'Where the wheel meets the car',
    body: 'Wishbones and push or pull rods link each wheel to the chassis. Springs and dampers control the movement, and carbon brake discs sit inside the wheel.',
    facts: [
      'Suspension sets the ride height and keeps the tyres in contact with the track.',
      'Carbon-carbon brake discs and pads routinely exceed 1,000 °C.',
      'Rear brakes are brake-by-wire, so friction braking can be blended with energy recovery from the electric motor.',
    ],
  },

  {
    id: 'front-wing',
    vh: 260,
    side: 'right',
    title: 'The first part to meet the air',
    body: 'The front wing sets how air flows over and under the whole car. In 2026 the front and rear wings are active and can change shape in set zones.',
    facts: [
      'Movable elements adjust to cut drag on straights or add downforce in corners.',
      'The old DRS flap no longer exists.',
    ],
  },

  {
    id: 'cockpit',
    vh: 260,
    side: 'left',
    title: 'The survival cell',
    body: "The driver sits low inside a carbon-fibre monocoque. The halo, a titanium frame above the cockpit, protects the driver's head.",
    facts: [
      'The tub is carbon fibre bonded to an aluminium honeycomb core.',
      'It must pass frontal, side, rear and roll-over crash tests before the car may race.',
      "The HANS device protects the driver's neck, and the seat is moulded to each driver.",
    ],
  },

  {
    id: 'power',
    vh: 260,
    side: 'right',
    title: 'Engine, motor and battery',
    body: 'The hybrid power unit pairs a 1.6-litre V6 turbo engine with a far stronger electric motor-generator and a battery.',
    stats: [
      { label: 'Engine', value: '1.6 L V6 turbo' },
      { label: 'Maximum revs', value: '15,000 rpm' },
      { label: 'Electric motor (MGU-K)', value: '350 kW' },
    ],
    facts: [
      "The RB22 runs the Red Bull Ford DM01, Red Bull's first in-house power unit, named after founder Dietrich Mateschitz.",
      'The MGU-H is gone for 2026, so electric power comes mainly from the MGU-K.',
      'Power is split almost evenly between the engine and electricity.',
      'The fuel is 100% advanced sustainable fuel.',
    ],
  },

  {
    id: 'rear-wing',
    vh: 260,
    side: 'left',
    title: 'Downforce at the back',
    body: 'The rear wing balances the front wing and flattens on the straights too. The FIA expects about 30 % less downforce and 55 % less drag than the previous cars.',
  },

  {
    id: 'floor',
    vh: 260,
    side: 'right',
    title: 'Downforce from underneath',
    body: 'The floor and diffuser speed up the air under the car and pull it toward the track. The 2026 floor is 100 mm narrower.',
    facts: [
      'Most of the downforce comes from the floor, through ground-effect tunnels.',
      'Ride height and floor shape are tightly controlled by the rules.',
    ],
  },

  {
    id: 'steering',
    vh: 420,
    side: 'left',
    title: 'A control centre weighing a few hundred grams',
    body: 'The steering wheel is a removable carbon-fibre unit with a display, shift lights and 20 to 30 or more controls. Layouts differ by team and driver, and drivers learn them in the simulator to work every control by feel.',
    cards: [
      { k: 'Paddle', t: 'Upshift', d: 'The right paddle changes up a gear.' },
      {
        k: 'Paddle',
        t: 'Downshift',
        d: 'The left paddle changes down a gear.',
      },
      {
        k: 'Paddle',
        t: 'Clutch',
        d: 'One or two paddles for race starts and leaving the pits. There is no clutch pedal.',
      },
      {
        k: 'Pit',
        t: 'Pit limiter',
        d: 'Holds the car at the pit-lane speed limit.',
      },
      { k: 'Team', t: 'Radio', d: 'Opens the line to the pit wall.' },
      {
        k: 'Balance',
        t: 'Brake bias',
        d: 'Plus and minus buttons move braking force between the front and rear wheels.',
      },
      {
        k: 'Balance',
        t: 'Differential',
        d: 'Settings for corner entry, mid-corner and exit.',
      },
      {
        k: 'Power',
        t: 'Power modes',
        d: 'Dials that choose how the power unit works and load preset maps for starts, safety cars and wet races.',
      },
      {
        k: 'Power',
        t: 'Overtake button',
        d: 'Deploys extra stored electrical energy.',
      },
      {
        k: 'Data',
        t: 'Mark',
        d: 'Flags a moment in the telemetry for the engineers to review later.',
      },
      { k: 'Driver', t: 'Drink', d: 'Delivers fluid to the driver.' },
      {
        k: 'Display',
        t: 'Shift lights and screen',
        d: 'LEDs flash at the best shift point. The screen shows gear, lap time, battery charge, tyres, temperatures and warnings.',
      },
    ],
  },

  {
    id: 'rules',
    vh: 440,
    side: 'right',
    title: 'A rulebook that changes every year',
    body: 'Sporting regulations say how the competition runs. Technical regulations say how cars must be built. The FIA updates both almost every year.',
    cards: [
      {
        k: 'Scoring',
        t: 'Points',
        d: 'The top ten score 25, 18, 15, 12, 10, 8, 6, 4, 2 and 1. Sprint races use a smaller scale.',
      },
      {
        k: 'Race',
        t: 'Distance',
        d: 'At least 305 km, or 260 km at Monaco. A race lasts up to two hours, or three if it is stopped by a red flag.',
      },
      {
        k: 'Qualifying',
        t: 'Knockout',
        d: 'Q1 lasts 18 minutes, Q2 15 and Q3 12. The fastest driver in Q3 takes pole.',
      },
      {
        k: 'Tyres',
        t: 'Two compounds',
        d: 'Pirelli is the only supplier. In a dry race each driver must use two different dry compounds.',
      },
      {
        k: 'Safety',
        t: 'Protection',
        d: 'The halo, front and rear crash structures, the HANS device, fire-resistant suits and constant medical monitoring.',
      },
      {
        k: 'Money',
        t: 'Cost cap',
        d: 'A budget cap limits spending on the car side, about $215 million for 2026, with a separate cap for power units.',
      },
      {
        k: 'Power units',
        t: 'Part limits',
        d: 'Each driver may use only a set number of engines and electrical parts a season. Going over means grid penalties.',
      },
      {
        k: '2026',
        t: 'A new era',
        d: 'No MGU-H, a stronger electric motor, 100% sustainable fuel, lighter cars and active aero in place of DRS.',
      },
      {
        k: 'Setup',
        t: 'Parc fermé',
        d: "After qualifying the car's setup is locked. Major changes before the race bring penalties.",
      },
      {
        k: 'Teams',
        t: 'Working limits',
        d: 'Working hours and curfews limit what teams may do, and radio calls between driver and pit wall are monitored.',
      },
    ],
  },

  {
    id: 'teams',
    vh: 440,
    side: 'left',
    title: 'Eleven teams, twenty-two drivers',
    body: "The 2026 grid has two new manufacturer entries: Audi, which took over Sauber, and Cadillac as a brand-new team. Kimi Antonelli of Mercedes won the drivers' title.",
    cards: [
      {
        k: 'Mercedes power',
        t: 'Mercedes',
        d: 'Kimi Antonelli and George Russell.',
      },
      {
        k: 'Ferrari power',
        t: 'Ferrari',
        d: 'Charles Leclerc and Lewis Hamilton.',
      },
      {
        k: 'Mercedes power',
        t: 'McLaren',
        d: 'Lando Norris and Oscar Piastri.',
      },
      {
        k: 'Red Bull Ford',
        t: 'Red Bull Racing',
        d: 'Max Verstappen and Isack Hadjar.',
      },
      {
        k: 'Red Bull Ford',
        t: 'Racing Bulls',
        d: 'Liam Lawson and Arvid Lindblad.',
      },
      {
        k: 'Honda power',
        t: 'Aston Martin',
        d: 'Fernando Alonso and Lance Stroll.',
      },
      {
        k: 'Mercedes power',
        t: 'Alpine',
        d: 'Pierre Gasly and Franco Colapinto.',
      },
      {
        k: 'Mercedes power',
        t: 'Williams',
        d: 'Carlos Sainz and Alexander Albon.',
      },
      { k: 'Ferrari power', t: 'Haas', d: 'Oliver Bearman and Esteban Ocon.' },
      {
        k: 'Audi power',
        t: 'Audi',
        d: 'Nico Hülkenberg and Gabriel Bortoleto.',
      },
      {
        k: 'Ferrari power',
        t: 'Cadillac',
        d: 'Sergio Pérez and Valtteri Bottas.',
      },
    ],
  },

  {
    id: 'weekend',
    vh: 340,
    side: 'right',
    title: 'How a race weekend runs',
    body: 'Most weekends run over three days. Teams use Friday and Saturday to set up the car, and everything is decided on Sunday.',
    cards: [
      {
        k: 'Friday',
        t: 'Practice',
        d: 'Free Practice 1 and 2, about 60 minutes each, for setup, tyre behaviour and race simulations.',
      },
      {
        k: 'Saturday',
        t: 'Qualifying',
        d: 'Free Practice 3 for last adjustments, then three knockout sessions set the starting grid.',
      },
      {
        k: 'Sunday',
        t: 'The Grand Prix',
        d: "The drivers' parade, the formation lap, a standing start and the race.",
      },
      {
        k: 'Sprint weekends',
        t: 'Compressed',
        d: "One practice session and sprint qualifying, then a short sprint race that awards points and qualifying for Sunday's race.",
      },
    ],
  },

  {
    id: 'calendar',
    vh: 320,
    side: 'left',
    title: 'A season across five continents',
    body: 'A season runs from March to December on a rotating but largely stable set of venues. Each track asks for a different setup: fast sweeps, tight street sections, elevation changes or heavy braking zones.',
    cards: [
      {
        k: 'Asia and Oceania',
        t: 'Pacific',
        d: 'Albert Park · Shanghai · Suzuka · Marina Bay',
      },
      {
        k: 'Middle East and Caucasus',
        t: 'East',
        d: 'Baku · Lusail · Yas Marina',
      },
      {
        k: 'Europe',
        t: 'Europe',
        d: 'Monaco · Barcelona-Catalunya · Madrid · Red Bull Ring · Silverstone · Spa-Francorchamps · Hungaroring · Zandvoort · Monza',
      },
      {
        k: 'The Americas',
        t: 'Americas',
        d: 'Miami · Circuit Gilles Villeneuve · Circuit of the Americas · Mexico City · Interlagos · Las Vegas Strip',
      },
    ],
  },

  {
    id: 'history',
    vh: 360,
    side: 'right',
    title: 'From Farina to Antonelli',
    body: 'The world championship began in 1950 and has grown from front-engined cars on thin tyres to hybrid, high-downforce machines.',
    cards: [
      {
        k: '1950',
        t: 'First champion',
        d: "Giuseppe Farina won the first Drivers' Championship.",
      },
      {
        k: 'Seven titles',
        t: 'Schumacher and Hamilton',
        d: 'Michael Schumacher and Lewis Hamilton won seven each. Juan Manuel Fangio won five.',
      },
      {
        k: 'Four titles',
        t: 'Prost, Vettel, Verstappen',
        d: 'Alain Prost, Sebastian Vettel and Max Verstappen have four each.',
      },
      {
        k: 'Recent champions',
        t: '2021 to 2026',
        d: 'Max Verstappen from 2021 to 2024, Lando Norris in 2025 and Kimi Antonelli in 2026, the youngest champion ever at 20.',
      },
      {
        k: 'Constructors',
        t: 'Ferrari',
        d: "Ferrari holds the record for constructors' titles. McLaren, Mercedes, Williams, Red Bull and Lotus have also had their eras.",
      },
      {
        k: 'Eras',
        t: 'Change and safety',
        d: 'Turbo cars, ground effect and hybrid power units came and went. Safety improved after tragic accidents.',
      },
    ],
  },

  {
    id: 'end',
    vh: 280,
    side: 'left',
    title: 'Now turn it yourself',
    body: 'Click the car, then drag to rotate and scroll to zoom. Press Esc or the X to come back.',
  },
];
export const credit = 'PASTE THE CREDIT LINE FROM SKETCHFAB HERE';
