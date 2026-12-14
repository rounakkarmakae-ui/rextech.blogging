export type NavCategory =
  | 'All'
  | 'Technology'
  | 'AI & Robotics'
  | 'Space'
  | 'Programming'
  | 'Gaming';

export interface ArticleHighlight {
  icon: string;
  accent: 'primary' | 'secondary';
  text: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface Article {
  id: string;
  slug: string;
  dispatchNumber: string;
  categoryLabel: string;
  navCategory: Exclude<NavCategory, 'All'>;
  accent: 'primary' | 'secondary';
  date: string;
  readTime: string;
  title: string;
  subtitle: string;
  author: {
    name: string;
    role: string;
    avatarUrl: string;
  };
  verificationLevel: string;
  primaryDomain: string;
  heroImage: string;
  heroAlt: string;
  figureCaption: string;
  figureTelemetry: string;
  highlights: ArticleHighlight[];
  keyMetric: {
    label: string;
    value: string;
    description: string;
  };
  leadSection: ArticleSection;
  pullQuote: {
    text: string;
    cite: string;
  };
  middleSection: ArticleSection;
  codeBlock: {
    filename: string;
    tag: string;
    code: string;
  };
  closingSection: ArticleSection;
}

export const MASCOT_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrARMwbRaZamyp02cAsnGpsu5irNg84J94gXV1zWEoeMB4IsD2bPfROttuTsEuuAN8lakUNrfsu6F4Ike8jPpow9EyI0Wv5RsRqyebHpv6TGGPDwLqetTXY-v8FxTmAyd__OtzXlI5qp48sqcXJmRbl-YFmYWhpeb1AxSjvSO0f22PPMxzjugSiq8vXwZms8MO_LewXn6gFirJinAZqdy1qAPDkWhCPVHSEakaPsIwan8DL6J1RCxx4mmTltrpokUTbx';

export const ARTICLES: Article[] = [
  {
    id: 'ai-changing-the-world',
    slug: 'how-artificial-intelligence-is-changing-the-world',
    dispatchNumber: 'DISPATCH #142',
    categoryLabel: 'AI & MACHINE LEARNING',
    navCategory: 'AI & Robotics',
    accent: 'primary',
    date: 'DEC 14, 2026',
    readTime: '8 MIN READ',
    title: 'HOW ARTIFICIAL INTELLIGENCE IS CHANGING THE WORLD.',
    subtitle:
      'From autonomous protein-folding laboratories to verifiable orbital mission control, next-generation reasoning models have crossed the threshold from passive assistants into active scientific infrastructure.',
    author: {
      name: 'Dr. Elena Vance',
      role: 'Principal AI Systems Editor',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'PEER-REVIEWED BRIEFING',
    primaryDomain: 'AUTONOMOUS REASONING',
    heroImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrAFfUZY_xRPCtLd4wn_mid-HbktvY8maJ3ybANKCFS_nGyFxSI-ZFaaEXgm3fvk4JYyNCbct05e_PuWgqJ5tPj3LCI3FJNCcrTmMYbXhFVWmh_wvd62a6kmXGFZAwfHEXbMEaBpN2yl5i9HVnmLuVX7vOIxlfQBna8Nt3AuwRagaOApA1woY5IrqLAdi00ZxYSpSAFq44QqlJT_6r7eHR4I87fNlXLqHJuIQj9VrT4M_gVz_ExbeInxpxw',
    heroAlt: 'Futuristic AI Neural Core Architecture',
    figureCaption: 'FIG 01 // DISTRIBUTED MULTIMODAL REASONING TOPOLOGY',
    figureTelemetry: 'LATENCY: 1.4 MS',
    highlights: [
      {
        icon: 'bolt',
        accent: 'primary',
        text: 'Closed-loop AI laboratories compress multi-year materials discovery into weeks.',
      },
      {
        icon: 'verified',
        accent: 'secondary',
        text: 'Deterministic simulation layers verify neural hypotheses before real-world actuation.',
      },
      {
        icon: 'satellite_alt',
        accent: 'primary',
        text: 'On-orbit inference allows deep-space probes to navigate without Earth round-trip delays.',
      },
    ],
    keyMetric: {
      label: 'KEY METRIC // 2027',
      value: '40X',
      description:
        'Faster physical collision prediction in sparse world models compared to classical solvers.',
    },
    leadSection: {
      heading: '1. From Pattern Matching to Physical Reasoning',
      paragraphs: [
        'For nearly a decade, mainstream machine learning excelled at statistical interpolation—predicting the next token in a sentence or classifying pixels in a static frame. That era is closing. The defining architecture of 2027 pairs neural intuition with structured world models capable of simulating causality, thermodynamics, and mechanical stress before taking a single physical action.',
        'In energy research and molecular engineering, autonomous discovery loops now formulate hypotheses, dispatch robotic wet-lab synthesizers, and evaluate spectrometer telemetry in continuous cycles. What once required a ten-year doctoral program now unfolds across a single weekend.',
      ],
    },
    pullQuote: {
      text: '“Verifiable intelligence is the breakthrough: systems that do not merely guess the answer, but prove why it holds under physical law.”',
      cite: '— DR. ELENA VANCE, REXTECH LABS',
    },
    middleSection: {
      heading: '2. Edge Intelligence Beyond Earth’s Atmosphere',
      paragraphs: [
        'When an autonomous spacecraft approaches an uncharted asteroid or maneuvers through orbital debris, waiting twenty minutes for a radio command from Earth is impossible. Radiation-hardened tensor accelerators now run quantized reasoning models directly inside flight computers.',
      ],
    },
    codeBlock: {
      filename: 'ORBITAL_INFERENCE_PIPELINE.RS',
      tag: 'DETERMINISTIC',
      code: `let telemetry = sensor_array.capture_frame();
let trajectory = world_model.predict_safe_path(&telemetry);
if verifier.check_constraints(&trajectory).is_ok() {
    thruster_bus.commit(trajectory);
}`,
    },
    closingSection: {
      heading: '3. What This Means for Builders in 2027',
      paragraphs: [
        'The most valuable engineers today are not those who treat AI as a black box, but those who design the verification harnesses, simulation environments, and robotic interfaces around it. As intelligence becomes abundant, precision engineering becomes the ultimate multiplier.',
      ],
    },
  },
  {
    id: 'future-of-humanoid-robotics',
    slug: 'the-future-of-humanoid-robotics',
    dispatchNumber: 'DISPATCH #141',
    categoryLabel: 'ROBOTICS',
    navCategory: 'AI & Robotics',
    accent: 'secondary',
    date: 'DEC 12, 2026',
    readTime: '6 MIN READ',
    title: 'THE FUTURE OF HUMANOID ROBOTICS.',
    subtitle:
      'High-torque quasi-direct-drive actuators and tactile whole-body foundation policies are transforming bipedal machines from fragile lab prototypes into continuous industrial collaborators.',
    author: {
      name: 'Marcus Kael',
      role: 'Lead Mechatronics Correspondent',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'LAB FIELD REPORT',
    primaryDomain: 'EMBODIED ACTUATION',
    heroImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrCGUGAqzbSHE_WHbpDrBdWeQGnMixyb_97e7FsC011b0c7Ng6aPJOp5onQie5r3ohbnHHTLrno7csDMRT5dkHeglyrHVvYjoPCXzC0C_EJfN42I2CHfuH0LiHRhRvAv0b5a1tGRUJ8gdW46-GV8mfh4nR7KltW_OGDdHrHfisvIDJjxy2P8-BExy-ZSrkyXsGsXBdtzxBGxeShbC_X8AUfLHqtoz0E-5kN4rggH7MhBWDh07zIjQ3W5oG_ssxxxYQ3YV3th',
    heroAlt: 'The Future of Humanoid Robotics',
    figureCaption: 'FIG 02 // WHOLE-BODY FORCE-CONTROL KINEMATICS',
    figureTelemetry: 'LOOP RATE: 1000 HZ',
    highlights: [
      {
        icon: 'precision_manufacturing',
        accent: 'secondary',
        text: 'Optical-tactile fingertips resolve micro-slip forces before fragile payloads shift.',
      },
      {
        icon: 'memory',
        accent: 'primary',
        text: 'Dual-rate control stacks separate 1 kHz torque reflexes from 10 Hz semantic planning.',
      },
      {
        icon: 'battery_charging_full',
        accent: 'secondary',
        text: 'Solid-state structural packs extend untethered warehouse shifts past 6 continuous hours.',
      },
    ],
    keyMetric: {
      label: 'CONTROL REFLEX // 2027',
      value: '1.8 MS',
      description:
        'End-to-end tactile feedback latency from fingertip strain gauge to wrist joint compensation.',
    },
    leadSection: {
      heading: '1. Beyond Choreographed Demos',
      paragraphs: [
        'For years, humanoid robotics suffered from the gap between scripted backflips and messy unstructured environments. Dropping a wrench, opening an uncalibrated latch, or stepping over loose cable harnesses routinely broke classical kinematic planners.',
        'The current generation replaces brittle inverse-kinematic state machines with vision-language-action policies trained across millions of randomized physics rollouts. When an unexpected obstacle shifts underfoot, impedance controllers absorb the shock naturally rather than fighting the floor.',
      ],
    },
    pullQuote: {
      text: '“Dexterity is not about stronger motors—it is about sensing millimeter contact pressures fast enough to never crush what you hold.”',
      cite: '— MARCUS KAEL, REXTECH ROBOTICS LAB',
    },
    middleSection: {
      heading: '2. Tactile Skins and Tendon-Driven Hands',
      paragraphs: [
        'The decisive battleground has shifted from bipedal balance to five-fingered manipulation. Embedded elastomer sensors inside synthetic pads now stream high-density shear vectors alongside stereo wrist cameras, enabling blind in-hand reorientation inside narrow electrical cabinets.',
      ],
    },
    codeBlock: {
      filename: 'ACTUATOR_TORQUE_LOOP.CPP',
      tag: 'REALTIME 1KHZ',
      code: `const auto wrench = tactile_skin.estimate_shear();
auto tau_cmd = mpc_solver.step(joint_state, wrench);
if (safety_guard.within_envelope(tau_cmd)) {
    ethercat_bus.write_torques(tau_cmd);
}`,
    },
    closingSection: {
      heading: '3. The Shared Factory Floor',
      paragraphs: [
        'Rather than replacing entire assembly lines with bespoke cages, general-purpose humanoids slot directly into existing human workstations. By late 2027, fleet learning ensures that a manipulation skill mastered in one facility propagates across thousands of units overnight.',
      ],
    },
  },
  {
    id: 'next-gen-space-technology',
    slug: 'exploring-the-next-generation-of-space-technology',
    dispatchNumber: 'DISPATCH #140',
    categoryLabel: 'SPACE EXPLORATION',
    navCategory: 'Space',
    accent: 'primary',
    date: 'DEC 10, 2026',
    readTime: '7 MIN READ',
    title: 'EXPLORING THE NEXT GENERATION OF SPACE TECHNOLOGY.',
    subtitle:
      'Full-flow staged combustion methalox boosters, laser inter-satellite optical meshes, and autonomous orbital propellant depots are turning cislunar space into an everyday engineering frontier.',
    author: {
      name: 'Aria Chen',
      role: 'Orbital Infrastructure Analyst',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'TELEMETRY VERIFIED',
    primaryDomain: 'ORBITAL LOGISTICS',
    heroImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrDXHq5YBTmlJec2inJ1WI71_Jsy8-d8vBzjtA3asPbtNdWGuheIeHsSgvjKosbZ24C4lSwxae3CdrMEFy9RLF09yr1hlZFFfbvtBKyIzoBZ8ZD_cKxwRGtgODQNq6eG3GYpq_NQovPWNmLWRVwNhnudON885R509huy0DF3qI8Ags6RBCe3XJbv0mzqyEQQgcQyydXz52RE7x-MhO9q36JHmG--3TJ8BT6SgBhuSZaH0TiL9iQgpcsD6VRXDA',
    heroAlt: 'Exploring the Next Generation of Space Technology',
    figureCaption: 'FIG 03 // AUTONOMOUS ORBITAL RENDEZVOUS & TRANSFER',
    figureTelemetry: 'ISP: 382 SEC',
    highlights: [
      {
        icon: 'rocket_launch',
        accent: 'primary',
        text: 'Rapid-turnaround booster catch towers slash launch cadence intervals to under 48 hours.',
      },
      {
        icon: 'wifi_tethering',
        accent: 'secondary',
        text: 'Coherent 100 Gbps optical crosslinks eliminate ground-station blind spots across LEO.',
      },
      {
        icon: 'public',
        accent: 'primary',
        text: 'Zero-boil-off cryogenic depots unlock multi-ton cargo deliveries directly to lunar south poles.',
      },
    ],
    keyMetric: {
      label: 'RECOVERY CADENCE // 2027',
      value: '99.4%',
      description:
        'Autonomous propulsive landing precision achieved within 0.4 meters of target catch arms.',
    },
    leadSection: {
      heading: '1. From Expendable Hardware to Orbital Airlines',
      paragraphs: [
        'For sixty years, spaceflight treated multimillion-dollar aerospace structures like single-use fireworks. Super-heavy reusable architectures and closed-cycle methane propulsion have inverted that equation, shifting mission budgets from launch survival to orbital utility.',
        'With payload costs dropping toward double digits per kilogram, universities, materials labs, and pharmaceutical startups can now iterate microgravity experiments every quarter instead of once per career.',
      ],
    },
    pullQuote: {
      text: '“Once orbital propellant transfer becomes routine, Earth’s gravity well ceases to be the ceiling on deep-space architecture.”',
      cite: '— ARIA CHEN, REXTECH AEROSPACE DESK',
    },
    middleSection: {
      heading: '2. Optical Constellations and Edge Compute in Vacuum',
      paragraphs: [
        'Modern orbital platforms no longer pipe raw sensor imagery back to ground servers for post-processing. Laser inter-satellite links route petabytes across vacuum meshes while radiation-tolerant compute blades classify wildfires, maritime anomalies, and atmospheric plumes directly on orbit.',
      ],
    },
    codeBlock: {
      filename: 'METHALOX_GIMBAL_CONTROL.RS',
      tag: 'FLIGHT CERTIFIED',
      code: `let attitude_err = imu_fusion.quaternion_delta(target_vector);
let gimbal_angles = pid_lqr.compute_deflection(attitude_err, dyn_pressure);
actuator_manifold.set_vector(gimbal_angles.clamp(-8.5, 8.5));`,
    },
    closingSection: {
      heading: '3. Designing for Permanent Presence',
      paragraphs: [
        'As modular commercial stations and lunar surface power grids come online, aerospace software engineering is merging with distributed systems engineering. Fault-tolerant telemetry, autonomous docking, and closed-loop life support will define the next decade of off-world infrastructure.',
      ],
    },
  },
  {
    id: 'best-programming-languages-2027',
    slug: 'best-programming-languages-to-learn-in-2027',
    dispatchNumber: 'DISPATCH #139',
    categoryLabel: 'PROGRAMMING',
    navCategory: 'Programming',
    accent: 'secondary',
    date: 'DEC 08, 2026',
    readTime: '9 MIN READ',
    title: 'BEST PROGRAMMING LANGUAGES TO LEARN IN 2027.',
    subtitle:
      'As AI synthesizes boilerplate, systems literacy matters more than ever: memory-safe Rust, deterministic Zig, typed TypeScript, and GPU-native Mojo lead the modern engineering stack.',
    author: {
      name: 'Devon Brooks',
      role: 'Staff Compilers & Systems Writer',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'BENCHMARK AUDITED',
    primaryDomain: 'SYSTEMS LANGUAGES',
    heroImage:
      'https://lh3.googleusercontent.com/aida/ALJJyrBiponkP0QX3KFsvor4dj4xr33DzNhBLUjI6JVnDqmfzxm2eA1nmqPq-to3q-PtYxFm2EwwGLQNdGedgMBaBc3p_cYiqEGcnDxL6tW6Oj4DSK3PubW52yNcN5Ki4s1blGRl2UhQBr47RZzwlySbBH_S77oqmi6qe-DS7yW6WHT7qti1F_UM2RW-Xc488xvvbGL1hwsYF5lmGv-mjKZblt-bE0jTiONan1qKMAUT7GQS_550F5BTg3QTi3AhmkKD8H_hGks',
    heroAlt: 'Best Programming Languages to Learn in 2027',
    figureCaption: 'FIG 04 // ZERO-COST MEMORY SAFETY & KERNEL TARGETS',
    figureTelemetry: 'THROUGHPUT: 14.2 GB/S',
    highlights: [
      {
        icon: 'terminal',
        accent: 'secondary',
        text: 'Rust dominates verified infrastructure, browser engines, and safety-critical firmware.',
      },
      {
        icon: 'speed',
        accent: 'primary',
        text: 'Zig and Mojo bridge low-level C ABI determinism with modern heterogeneous compute.',
      },
      {
        icon: 'code',
        accent: 'secondary',
        text: 'Strict TypeScript remains the undisputed lingua franca for full-stack web interfaces.',
      },
    ],
    keyMetric: {
      label: 'MEMORY DEFECT DROP // 2027',
      value: '12X',
      description:
        'Reduction in production memory-corruption CVEs across teams migrating core services to Rust.',
    },
    leadSection: {
      heading: '1. Why Language Choice Matters More in the AI Era',
      paragraphs: [
        'When code assistants can emit hundreds of lines of glue logic in seconds, strong type systems and compiler guarantees become your primary defense against subtle architectural rot. Languages that encode ownership, lifetimes, and error states directly in their signatures turn the compiler into an uncompromising verification partner.',
        'Engineers who understand memory layouts, SIMD vectorization, and async runtimes will consistently outperform those who rely solely on opaque runtime abstractions.',
      ],
    },
    pullQuote: {
      text: '“Strong compilers do not slow builders down—they eliminate whole classes of late-night production failures before code ever ships.”',
      cite: '— DEVON BROOKS, REXTECH SYSTEMS',
    },
    middleSection: {
      heading: '2. The 2027 Polyglot Stack',
      paragraphs: [
        'No single syntax rules every layer. High-assurance backends and edge runtimes increasingly standardize on Rust or Go; custom tensor kernels leverage Mojo and Triton; and interactive product surfaces unify on TypeScript with WebGPU acceleration.',
      ],
    },
    codeBlock: {
      filename: 'HYBRID_KERNEL_DISPATCH.ZIG',
      tag: 'ZERO ALLOC',
      code: `pub fn dispatchBatch(allocator: std.mem.Allocator, jobs: []const Task) !void {
    var arena = std.heap.ArenaAllocator.init(allocator);
    defer arena.deinit();
    for (jobs) |job| try kernel.execute(arena.allocator(), job);
}`,
    },
    closingSection: {
      heading: '3. What to Master Next',
      paragraphs: [
        'Pick one systems language that forces you to reason about bytes and concurrency (Rust or Zig), pair it with TypeScript for rapid product iteration, and build fluency in GPU shader pipelines. Fundamentals age gracefully while frameworks rotate.',
      ],
    },
  },
  {
    id: 'silicon-photonics-optical-compute',
    slug: 'silicon-photonics-and-optical-ai-interconnects',
    dispatchNumber: 'DISPATCH #138',
    categoryLabel: 'TECHNOLOGY',
    navCategory: 'Technology',
    accent: 'primary',
    date: 'DEC 05, 2026',
    readTime: '6 MIN READ',
    title: 'SILICON PHOTONICS AND THE END OF COPPER BOTTLENECKS.',
    subtitle:
      'Co-packaged optical waveguides are moving terabits directly off silicon dies using modulated laser light, slashing data-center thermal dissipation while scaling cluster bandwidth.',
    author: {
      name: 'Dr. Kenji Takahashi',
      role: 'Hardware & Semiconductor Editor',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'FOUNDRY BENCHMARK',
    primaryDomain: 'PHOTONIC SILICON',
    heroImage: '/src/assets/images/article_quantum_photonics_1797234632142.jpg',
    heroAlt: 'Precision silicon photonics microchip inside dark laboratory chamber',
    figureCaption: 'FIG 05 // CO-PACKAGED OPTICAL WAVEGUIDE FABRIC',
    figureTelemetry: 'BANDWIDTH: 1.6 TB/S',
    highlights: [
      {
        icon: 'flare',
        accent: 'primary',
        text: 'Micro-ring resonators multiplex 16 wavelengths on a single hair-thin silicon waveguide.',
      },
      {
        icon: 'thermostat',
        accent: 'secondary',
        text: 'Optical die-to-die links cut SerDes electrical power draw by over 65 percent.',
      },
      {
        icon: 'hub',
        accent: 'primary',
        text: 'All-to-all photonic switches flatten memory pools across thousands of accelerators.',
      },
    ],
    keyMetric: {
      label: 'DIE INTERCONNECT // 2027',
      value: '1.6 TB/S',
      description:
        'Sustained bidirectional optical throughput per shoreline millimeter on next-gen chiplets.',
    },
    leadSection: {
      heading: '1. Hitting the Copper Wall',
      paragraphs: [
        'Moving bits millimeters across a silicon package costs orders of magnitude less energy than pushing high-frequency electrons across copper traces to an adjacent rack. As frontier clusters scaled past tens of thousands of accelerators, electrical interconnects began consuming nearly a third of total rack power.',
        'Silicon photonics replaces lossy copper channels with integrated laser waveguides etched directly alongside CMOS logic using standard lithography.',
      ],
    },
    pullQuote: {
      text: '“When photons carry data straight off the compute die, an entire data center begins behaving like a single unified processor.”',
      cite: '— DR. KENJI TAKAHASHI, REXTECH HARDWARE',
    },
    middleSection: {
      heading: '2. Disaggregated Memory Pools',
      paragraphs: [
        'With sub-microsecond optical switching, compute blades no longer waste expensive HBM capacity stranded on idle nodes. Memory becomes a composable optical fabric allocated dynamically per workload.',
      ],
    },
    codeBlock: {
      filename: 'OPTICAL_MZI_CALIBRATION.PY',
      tag: 'WAVELENGTH LOCK',
      code: `phase_bias = interferometer.sweep_thermal_heaters(channel_nm=1310.4)
extinction_db = photodiode_array.measure_contrast(phase_bias)
assert extinction_db > 24.0, "Waveguide lock below threshold"`,
    },
    closingSection: {
      heading: '3. The Road to All-Optical Matrix Math',
      paragraphs: [
        'Beyond interconnects, experimental Mach-Zehnder interferometer meshes are beginning to execute linear matrix multiplications at the speed of light through passive phase shifts—pointing toward ultra-low-energy inference hardware by the end of the decade.',
      ],
    },
  },
  {
    id: 'neural-spatial-rendering-engines',
    slug: 'neural-spatial-rendering-in-next-gen-gaming',
    dispatchNumber: 'DISPATCH #137',
    categoryLabel: 'GAMING & GRAPHICS',
    navCategory: 'Gaming',
    accent: 'secondary',
    date: 'DEC 02, 2026',
    readTime: '7 MIN READ',
    title: 'NEURAL SPATIAL RENDERING IN NEXT-GEN GAMING.',
    subtitle:
      'Hardware path tracing, 3D Gaussian splatting, and neural material synthesis are converging inside real-time engines to deliver cinema-grade lighting at 240 Hz.',
    author: {
      name: 'Sora Lindqvist',
      role: 'Real-Time Graphics Architect',
      avatarUrl: MASCOT_LOGO_URL,
    },
    verificationLevel: 'FRAME-TIME PROFILED',
    primaryDomain: 'NEURAL GRAPHICS',
    heroImage: '/src/assets/images/article_spatial_gaming_1797234633352.jpg',
    heroAlt: 'Real-time raytraced obsidian architecture with cyan and warm volumetric light',
    figureCaption: 'FIG 06 // REAL-TIME NEURAL RADIANCE CACHING',
    figureTelemetry: 'FRAME TIME: 4.1 MS',
    highlights: [
      {
        icon: 'auto_awesome_mosaic',
        accent: 'secondary',
        text: 'Neural radiance caches compute multi-bounce global illumination in under 0.8 milliseconds.',
      },
      {
        icon: 'view_in_ar',
        accent: 'primary',
        text: 'Hybrid meshlet + Gaussian splat pipelines stream photoreal environments with zero LOD pop.',
      },
      {
        icon: 'sports_esports',
        accent: 'secondary',
        text: 'Hardware ray-reconstruction preserves razor-sharp reflections without temporal ghosting.',
      },
    ],
    keyMetric: {
      label: 'PATH-TRACED TARGET // 2027',
      value: '240 FPS',
      description:
        'Effective frame cadence combining native path-traced primaries with neural frame synthesis.',
    },
    leadSection: {
      heading: '1. Replacing Baked Lightmaps Forever',
      paragraphs: [
        'For three decades, interactive 3D worlds relied on clever illusions—pre-baked shadow maps, screen-space reflection hacks, and static cube probes that shattered the moment a wall collapsed or a door swung open.',
        'By embedding tiny neural radiance networks inside GPU shader cores, engines can now query indirect bounced illumination dynamically across fully destructible geometry.',
      ],
    },
    pullQuote: {
      text: '“True physical lighting changes gameplay—when every flash, shadow, and bounce is real, players read spaces intuitively.”',
      cite: '— SORA LINDQVIST, REXTECH INTERACTIVE',
    },
    middleSection: {
      heading: '2. Procedural Worlds with Deterministic Physics',
      paragraphs: [
        'Modern engines pair neural texture compression with deterministic rigid-body solvers, ensuring that complex destructible architecture stays perfectly synchronized across competitive multiplayer clients.',
      ],
    },
    codeBlock: {
      filename: 'GAUSSIAN_RAY_DISPATCH.WGSL',
      tag: 'WEBGPU SHADER',
      code: `let radiance = neural_cache.sample_irradiance(hit.world_pos, hit.normal);
let direct = trace_shadow_rays(hit.world_pos, scene_lights);
framebuffer[pixel_idx] = tone_map_aces(direct + radiance * hit.albedo);`,
    },
    closingSection: {
      heading: '3. Open Standards on the Web',
      paragraphs: [
        'With WebGPU compute shaders reaching parity across desktop and mobile silicon, console-class spatial visualizers and interactive simulations now boot instantaneously inside a standard browser tab.',
      ],
    },
  },
];

export const HEADER_NAV_ITEMS: {
  label: string;
  view: 'home' | 'about' | 'category';
  category?: NavCategory;
}[] = [
  { label: 'Home', view: 'home', category: 'All' },
  { label: 'Technology', view: 'category', category: 'Technology' },
  { label: 'AI & Robotics', view: 'category', category: 'AI & Robotics' },
  { label: 'Space', view: 'category', category: 'Space' },
  { label: 'Programming', view: 'category', category: 'Programming' },
  { label: 'Gaming', view: 'category', category: 'Gaming' },
  { label: 'About', view: 'about' },
];
