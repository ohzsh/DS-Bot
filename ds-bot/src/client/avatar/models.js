import { capsule, circle2, box2, box512, ellipsoid, extrude, outline, polygonDistance, puffy, rad, roundBox, roundCone, smin, sphere, torus } from './sdf.js'
import { STAR_BODY } from './outlines.js'

// Smooth intersection: keeps the interior of both fields with a soft beveled crease.
const smax = (k, a, b) => (p) => {
  const da = a(p)
  const db = b(p)
  const h = Math.max(k - Math.abs(da - db), 0) / k
  return Math.max(da, db) + (h * h * k) / 4
}

// The 3D models behind DS Bot's characters, each a signed distance in object space
// (x right, y up, z toward the viewer, about two units across).
// `eyes` are [x, y] spots on the front, found by a ray along -z; `eye` scales the
// capsule (1 = 10 by 23 units at a face-on spot). `paints` are decals on the model's
// front: a region (negative inside) of the surface point, drawn in a fixed color over
// the body color.

// The view every character is drawn from at rest: its face turned to the viewer's
// right, its top tipped toward the viewer, leaning back a little. The engine turns a
// character away from this view and back.
export const VIEW = Object.freeze({ yaw: 34, pitch: 16, roll: 10 })

// Picker order (4 rows of 5): ocean creatures from the Chief whale down to reef friends.
// Legacy shapes (magnet, ring, gem) follow at the end so existing Bots keep rendering
// while staying out of the picker.
export const ORDER = [
  'whale', 'octopus', 'starfish', 'jellyfish', 'crab',
  'dolphin', 'turtle', 'puffer', 'seal', 'penguin',
  'shark', 'manta', 'squid', 'seahorse', 'narwhal',
  'scallop', 'fish', 'conch', 'lobster', 'coral',
]

// `grid` is the resolution of the baked 2D outlines (starfish).
export function createModels({ grid = 260 } = {}) {
  const starOutline = outline([STAR_BODY], { ...box512(256, 262), grow: 24, grid })
  // Docker-inspired whale: plump boat-hull body with flat-beveled back, upturned forked tail,
  // and cleanly stepped rounded container blocks rooted solidly into the upper deck.
  const whaleHull = smax(0.14, ellipsoid([0.16, -0.18, 0], [0.96, 0.78, 0.56]), p => p[1] - 0.06)
  const whaleBody = smin(0.14,
    whaleHull,
    roundCone([-0.54, -0.18, -0.02], [-1.08, 0.24, -0.02], 0.24, 0.09),
    ellipsoid([-1.02, 0.56, -0.02], [0.15, 0.36, 0.11], 14),
    ellipsoid([-1.32, 0.26, -0.02], [0.15, 0.32, 0.11], 72))
  const jellyBell = smax(0.18, ellipsoid([0, 0.28, 0], [0.92, 0.66, 0.70]), p => -0.02 - p[1])
  const pufferSpikes = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
    const a = rad(deg)
    const c = Math.cos(a)
    const s = Math.sin(a)
    return roundCone([c * 0.60, s * 0.60, 0], [c * 1.02, s * 1.02, 0], 0.22, 0.085)
  })
  const scallopLobes = [-56, -28, 0, 28, 56].map((deg) => {
    const a = rad(deg)
    return roundCone([0, -0.34, 0], [Math.sin(a) * 0.90, -0.34 + Math.cos(a) * 1.12, 0], 0.20, 0.22)
  })

  // Marine characters: Docker-inspired Chief whale + 19 distinct abstract ocean creatures,
  // all rendered in pure solid ink with two vertical cutout eyes.
  const MARINE = {
    whale: {
      label: 'Whale',
      keepShading: true,
      cell: 0.036,
      sdf: smin(0.08,
        whaleBody,
        roundBox([-0.26, 0.14, 0], [0.18, 0.26, 0.42], 0.065),
        roundBox([0.24, 0.12, 0], [0.18, 0.24, 0.42], 0.065),
        roundBox([-0.01, 0.30, 0], [0.17, 0.34, 0.40], 0.065)),
      eyes: [[0.00, -0.26], [0.38, -0.26]],
      eye: 0.94,
    },
    octopus: {
      label: 'Octopus',
      sdf: smin(0.15,
        ellipsoid([0, 0.18, 0], [0.74, 0.64, 0.66]),
        capsule([-0.46, -0.32, 0.08], [-0.76, -0.6, 0.18], 0.19),
        capsule([-0.16, -0.38, 0.14], [-0.24, -0.72, 0.22], 0.19),
        capsule([0.18, -0.38, 0.12], [0.26, -0.72, 0.18], 0.19),
        capsule([0.48, -0.32, 0.04], [0.76, -0.58, 0.08], 0.19)),
      eyes: [[-0.22, 0.18], [0.22, 0.18]],
      eye: 0.9,
    },
    starfish: {
      label: 'Starfish',
      sdf: puffy(starOutline, 0.11, 0.21),
      prepare: [starOutline],
      eyes: [[-0.17, -0.02], [0.17, -0.02]],
      eye: 0.85,
    },
    jellyfish: {
      label: 'Jellyfish',
      cell: 0.038,
      sdf: smin(0.12,
        jellyBell,
        capsule([-0.54, 0.14, 0.02], [-0.62, -0.76, 0.02], 0.125),
        capsule([-0.19, 0.14, 0.04], [-0.18, -0.84, 0.04], 0.125),
        capsule([0.18, 0.14, 0.02], [0.20, -0.82, 0.02], 0.125),
        capsule([0.54, 0.14, 0.00], [0.64, -0.72, 0.00], 0.125)),
      eyes: [[-0.28, 0.34], [0.14, 0.34]],
      eye: 0.88,
    },
    crab: {
      label: 'Crab',
      cell: 0.036,
      sdf: smin(0.07,
        ellipsoid([0, -0.20, 0], [0.84, 0.54, 0.56]),
        capsule([-0.58, 0.06, 0], [-0.88, 0.36, 0], 0.13),
        capsule([-0.88, 0.36, 0], [-0.84, 0.80, 0], 0.16),
        capsule([-0.84, 0.80, 0], [-0.54, 0.86, 0], 0.13),
        capsule([-0.74, 0.38, 0], [-0.42, 0.50, 0], 0.13),
        capsule([0.58, 0.06, 0], [0.88, 0.36, 0], 0.13),
        capsule([0.88, 0.36, 0], [0.84, 0.80, 0], 0.16),
        capsule([0.84, 0.80, 0], [0.54, 0.86, 0], 0.13),
        capsule([0.74, 0.38, 0], [0.42, 0.50, 0], 0.13),
        capsule([-0.68, -0.30, 0.02], [-1.08, -0.44, 0.02], 0.125),
        capsule([-0.58, -0.48, 0.02], [-0.94, -0.76, 0.02], 0.125),
        capsule([0.68, -0.30, 0], [1.08, -0.44, 0], 0.125),
        capsule([0.58, -0.48, 0], [0.94, -0.76, 0], 0.125)),
      eyes: [[-0.26, -0.16], [0.18, -0.16]],
      eye: 0.88,
    },
    dolphin: {
      label: 'Dolphin',
      cell: 0.038,
      sdf: smin(0.14,
        ellipsoid([0.04, -0.08, 0], [0.74, 0.48, 0.50], -16),
        roundCone([0.44, -0.14, 0.04], [1.04, -0.34, 0.06], 0.28, 0.12),
        roundCone([-0.46, -0.08, -0.02], [-1.00, -0.44, -0.02], 0.31, 0.11),
        ellipsoid([-1.20, -0.26, -0.02], [0.14, 0.32, 0.10], 56),
        ellipsoid([-1.04, -0.64, -0.02], [0.14, 0.30, 0.10], -18),
        roundCone([-0.08, 0.28, -0.02], [-0.40, 0.78, -0.04], 0.25, 0.08),
        roundCone([0.10, -0.44, 0.14], [-0.12, -0.78, 0.18], 0.18, 0.08)),
      eyes: [[-0.14, -0.06], [0.22, -0.10]],
      eye: 0.84,
    },
    turtle: {
      label: 'Turtle',
      cell: 0.04,
      sdf: smin(0.10,
        ellipsoid([0, -0.06, 0], [0.68, 0.78, 0.56]),
        sphere([0, 0.80, 0.02], 0.31),
        ellipsoid([-0.82, 0.06, 0.02], [0.46, 0.22, 0.16], 18),
        ellipsoid([0.82, 0.04, -0.02], [0.46, 0.22, 0.16], -18),
        ellipsoid([-0.50, -0.76, 0.02], [0.28, 0.18, 0.14], 38),
        ellipsoid([0.56, -0.74, -0.02], [0.30, 0.18, 0.14], -38)),
      eyes: [[-0.24, 0.02], [0.16, 0.02]],
      eye: 0.88,
    },
    puffer: {
      label: 'Puffer',
      cell: 0.04,
      sdf: smin(0.08, sphere([0, 0, 0], 0.76), ...pufferSpikes),
      eyes: [[-0.26, 0.04], [0.16, 0.04]],
      eye: 0.92,
    },
    seal: {
      label: 'Seal',
      cell: 0.04,
      sdf: smin(0.15,
        ellipsoid([0.04, -0.24, 0], [0.78, 0.58, 0.60]),
        sphere([0.06, 0.34, 0.04], 0.60),
        ellipsoid([-0.68, -0.52, 0.18], [0.38, 0.17, 0.16], 20),
        ellipsoid([0.74, -0.48, 0.10], [0.38, 0.17, 0.16], -20),
        roundCone([-0.46, -0.34, -0.04], [-1.06, 0.02, -0.06], 0.28, 0.12),
        ellipsoid([-1.10, 0.20, -0.06], [0.16, 0.28, 0.12], 18)),
      eyes: [[-0.24, 0.28], [0.06, 0.28]],
      eye: 0.84,
    },
    penguin: {
      label: 'Penguin',
      cell: 0.038,
      sdf: smin(0.10,
        ellipsoid([0, -0.16, 0], [0.64, 0.76, 0.58]),
        sphere([0, 0.44, 0.02], 0.50),
        roundCone([0.34, 0.42, 0.14], [0.74, 0.34, 0.18], 0.16, 0.075),
        capsule([-0.52, 0.12, 0], [-0.96, -0.28, 0.02], 0.155),
        capsule([0.52, 0.12, 0], [0.96, -0.28, -0.02], 0.155),
        ellipsoid([-0.32, -0.88, 0.12], [0.28, 0.15, 0.22]),
        ellipsoid([0.34, -0.88, 0.10], [0.28, 0.15, 0.22])),
      eyes: [[-0.24, 0.44], [0.10, 0.44]],
      eye: 0.86,
    },
    shark: {
      label: 'Shark',
      cell: 0.038,
      sdf: smin(0.12,
        ellipsoid([0.12, -0.10, 0], [0.88, 0.54, 0.56]),
        roundCone([0.46, -0.08, 0], [1.08, -0.10, 0.02], 0.38, 0.18),
        roundCone([0.10, 0.28, 0], [-0.20, 0.96, -0.02], 0.32, 0.09),
        roundCone([-0.48, -0.10, -0.02], [-1.04, -0.08, -0.02], 0.32, 0.12),
        roundCone([-0.96, -0.06, -0.02], [-1.32, 0.52, -0.02], 0.16, 0.08),
        roundCone([-0.96, -0.12, -0.02], [-1.24, -0.58, -0.02], 0.15, 0.08),
        roundCone([0.14, -0.44, 0.12], [-0.14, -0.80, 0.16], 0.20, 0.08)),
      eyes: [[0.00, -0.04], [0.38, -0.04]],
      eye: 0.88,
    },
    manta: {
      label: 'Manta',
      cell: 0.038,
      sdf: smin(0.12,
        ellipsoid([0, 0.04, 0.04], [0.58, 0.62, 0.42]),
        roundCone([-0.14, 0.16, 0], [-1.14, -0.08, -0.04], 0.46, 0.13),
        roundCone([0.14, 0.16, 0], [1.14, -0.08, -0.04], 0.46, 0.13),
        capsule([-0.24, 0.48, 0.04], [-0.36, 0.86, 0.06], 0.13),
        capsule([0.24, 0.48, 0.04], [0.36, 0.86, 0.06], 0.13),
        roundCone([0, -0.34, -0.02], [-0.14, -0.98, -0.04], 0.20, 0.07)),
      eyes: [[-0.24, 0.08], [0.16, 0.08]],
      eye: 0.88,
    },
    squid: {
      label: 'Squid',
      cell: 0.038,
      sdf: smin(0.09,
        roundCone([0, 0.14, 0], [0, 0.86, 0], 0.48, 0.14),
        roundCone([0, 0.72, 0], [-0.82, 0.24, -0.02], 0.24, 0.11),
        roundCone([0, 0.72, 0], [0.82, 0.24, -0.02], 0.24, 0.11),
        ellipsoid([0, -0.04, 0.04], [0.50, 0.56, 0.48]),
        roundCone([-0.32, -0.34, 0.02], [-0.46, -0.94, 0.04], 0.14, 0.085),
        roundCone([-0.08, -0.38, 0.04], [-0.10, -0.98, 0.06], 0.14, 0.085),
        roundCone([0.14, -0.38, 0.02], [0.18, -0.96, 0.04], 0.14, 0.085),
        roundCone([0.36, -0.34, 0.00], [0.50, -0.90, 0.02], 0.135, 0.08)),
      eyes: [[-0.22, -0.02], [0.12, -0.02]],
      eye: 0.86,
    },
    seahorse: {
      label: 'Seahorse',
      cell: 0.038,
      sdf: smin(0.11,
        sphere([0.04, 0.48, 0.04], 0.48),
        roundCone([0.32, 0.44, 0.08], [0.86, 0.34, 0.10], 0.20, 0.11),
        sphere([-0.08, 0.86, 0], 0.18),
        ellipsoid([0.04, -0.06, 0.02], [0.50, 0.48, 0.44]),
        ellipsoid([-0.48, 0.04, -0.04], [0.24, 0.24, 0.12], 12),
        roundCone([-0.10, -0.38, 0], [-0.34, -0.84, 0], 0.25, 0.14),
        capsule([-0.34, -0.84, 0], [0.22, -0.96, 0.02], 0.135),
        capsule([0.22, -0.96, 0.02], [0.42, -0.68, 0.04], 0.13)),
      eyes: [[-0.14, 0.48], [0.16, 0.48]],
      eye: 0.78,
    },
    narwhal: {
      label: 'Narwhal',
      cell: 0.036,
      sdf: smin(0.12,
        ellipsoid([0.00, -0.18, 0], [0.78, 0.62, 0.62]),
        roundCone([0.42, -0.10, 0.06], [1.24, -0.18, 0.10], 0.16, 0.065),
        roundCone([-0.54, -0.18, -0.02], [-1.00, 0.18, -0.02], 0.22, 0.09),
        ellipsoid([-1.00, 0.44, -0.02], [0.13, 0.30, 0.09], 16),
        ellipsoid([-1.24, 0.22, -0.02], [0.13, 0.28, 0.09], 70)),
      eyes: [[-0.18, -0.16], [0.18, -0.16]],
      eye: 0.9,
    },
    scallop: {
      label: 'Scallop',
      cell: 0.038,
      sdf: smin(0.055,
        ellipsoid([0, 0.02, 0.06], [0.72, 0.56, 0.48]),
        roundCone([0, -0.46, 0], [0, -0.68, 0], 0.30, 0.22),
        roundBox([0, -0.76, 0], [0.54, 0.14, 0.20], 0.09),
        ...scallopLobes),
      eyes: [[-0.24, 0.02], [0.16, 0.02]],
      eye: 0.9,
    },
    fish: {
      label: 'Fish',
      cell: 0.04,
      sdf: smin(0.11,
        ellipsoid([0.14, -0.08, 0], [0.74, 0.52, 0.52], -18),
        roundCone([-0.38, -0.06, -0.02], [-0.72, -0.02, -0.02], 0.25, 0.14),
        roundCone([-0.68, 0.04, -0.02], [-1.14, 0.56, -0.02], 0.18, 0.14),
        roundCone([-0.68, -0.08, -0.02], [-1.14, -0.54, -0.02], 0.18, 0.14),
        roundCone([0.04, 0.34, -0.02], [-0.36, 0.72, -0.02], 0.26, 0.12),
        ellipsoid([0.04, -0.60, -0.02], [0.24, 0.16, 0.10], -12)),
      eyes: [[-0.04, -0.06], [0.32, -0.10]],
      eye: 0.9,
    },
    conch: {
      label: 'Conch',
      cell: 0.036,
      sdf: smin(0.04,
        ellipsoid([0.22, -0.20, 0.04], [0.72, 0.66, 0.58]),
        ellipsoid([-0.24, 0.14, -0.02], [0.42, 0.56, 0.40], 26),
        ellipsoid([-0.60, 0.40, -0.04], [0.30, 0.42, 0.28], 28),
        roundCone([-0.68, 0.44, -0.04], [-1.10, 0.70, -0.04], 0.24, 0.08)),
      eyes: [[-0.04, -0.18], [0.34, -0.18]],
      eye: 0.92,
    },
    lobster: {
      label: 'Lobster',
      cell: 0.036,
      sdf: smin(0.075,
        ellipsoid([0, -0.08, 0], [0.58, 0.68, 0.52]),
        capsule([-0.36, 0.28, 0], [-0.66, 0.62, 0], 0.125),
        ellipsoid([-0.70, 0.80, 0], [0.26, 0.34, 0.19], 18),
        capsule([-0.56, 0.62, 0.02], [-0.38, 0.88, 0.02], 0.11),
        capsule([0.36, 0.26, 0], [0.66, 0.56, 0], 0.125),
        ellipsoid([0.70, 0.74, 0], [0.26, 0.34, 0.19], -18),
        capsule([0.56, 0.56, 0.02], [0.38, 0.82, 0.02], 0.11),
        ellipsoid([0, -0.84, 0], [0.24, 0.22, 0.14]),
        ellipsoid([-0.40, -0.80, 0], [0.28, 0.16, 0.12], 22),
        ellipsoid([0.40, -0.80, 0], [0.28, 0.16, 0.12], -22)),
      eyes: [[-0.22, -0.06], [0.14, -0.06]],
      eye: 0.86,
    },
    coral: {
      label: 'Coral',
      cell: 0.04,
      sdf: smin(0.11,
        ellipsoid([0, -0.34, 0.04], [0.72, 0.54, 0.54]),
        capsule([-0.32, -0.10, 0], [-0.66, 0.54, 0], 0.21),
        capsule([-0.50, 0.20, 0], [-0.88, 0.34, 0.02], 0.16),
        capsule([-0.06, 0.02, -0.02], [-0.10, 0.78, -0.02], 0.21),
        capsule([0.28, -0.10, 0], [0.54, 0.52, -0.02], 0.20),
        capsule([0.44, 0.16, 0], [0.76, 0.22, -0.02], 0.15)),
      eyes: [[-0.24, -0.32], [0.16, -0.32]],
      eye: 0.9,
    },
  }

  // Legacy shapes stay renderable for Bots that already saved them, while staying out of the picker.
  const LEGACY = {
    magnet: {
      sdf: extrude((x, y) => Math.max(y < 0 ? Math.abs(Math.hypot(x, y) - 0.56) - 0.24 : Math.abs(Math.abs(x) - 0.56) - 0.24, y - 0.72), 0.22, 0.1),
      eyes: [[-0.17, -0.56], [0.17, -0.56]],
      eye: 0.72,
    },
    ring: {
      sdf: torus([0, 0, 0], 0.64, 0.3),
      eyes: [[-0.2, -0.64], [0.2, -0.64]],
      eye: 0.62,
    },
    gem: {
      sdf: extrude((x, y) => polygonDistance([[[-0.52, 0.56], [0.52, 0.56], [0.94, 0.12], [0, -0.86], [-0.94, 0.12]]], x, y), 0.24, 0.1),
      eyes: [[-0.2, 0.2], [0.2, 0.2]],
      eye: 0.8,
    },
  }
  return { ...Object.fromEntries(ORDER.map(id => [id, MARINE[id]])), ...LEGACY }
}
