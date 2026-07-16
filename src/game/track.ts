interface Segment {
  /** World-distance units this segment lasts before the next one begins. */
  length: number;
  /** Target curvature, -1 (hard left) .. 1 (hard right). 0 is straight. */
  curve: number;
}

const SEGMENT_KINDS: Segment[] = [
  { curve: 0, length: 260 },
  { curve: 0, length: 180 },
  { curve: 0.5, length: 170 },
  { curve: -0.5, length: 170 },
  { curve: 0.9, length: 140 },
  { curve: -0.9, length: 140 },
];

const CURVE_SMOOTH_RATE = 1.4;

/** Endless, procedurally generated sequence of straights and curves, Enduro-style. */
export class Track {
  private segments: Segment[] = [];
  private segmentIndex = 0;
  private distanceIntoSegment = 0;

  /** Smoothed curvature currently being driven, -1..1. Used to bend the road and drift the car. */
  curve = 0;

  private readonly rng: () => number;

  /** `rng` is injectable so tests can force a deterministic sequence of segments. */
  constructor(rng: () => number = Math.random) {
    this.rng = rng;
    this.segments.push(this.pickNextSegment());
  }

  private pickNextSegment(): Segment {
    const kind = SEGMENT_KINDS[Math.floor(this.rng() * SEGMENT_KINDS.length)];
    return { ...kind };
  }

  update(distanceDelta: number, dt: number): void {
    this.distanceIntoSegment += distanceDelta;
    let segment = this.segments[this.segmentIndex];

    while (this.distanceIntoSegment > segment.length) {
      this.distanceIntoSegment -= segment.length;
      this.segmentIndex++;
      if (this.segmentIndex >= this.segments.length) {
        this.segments.push(this.pickNextSegment());
      }
      segment = this.segments[this.segmentIndex];
    }

    const rate = Math.min(1, CURVE_SMOOTH_RATE * dt);
    this.curve += (segment.curve - this.curve) * rate;
  }
}
