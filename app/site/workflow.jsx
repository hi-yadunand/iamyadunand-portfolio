import { ResearchNotes, Interface, Refinement } from "./workflow-art";

// The outer turns extend past the gutters of the centered layout, even on
// ultrawide displays. Each pair of paths meets beyond the viewport edge.
const steps = [
  {
    title: "Discover",
    copy: "I start by understanding your goals, audience, and what your product needs to do. Together, we define the scope, priorities, and experience we want to create.",
    art: <ResearchNotes />,
    curve: ["M-1700 62 H-48 C76 62 137 14 270 14 C520 14 512 302 775 302 C1080 302 2700 264 2700 158", "M2700 158 C2700 52 1010 45 766 45 C537 45 578 296 500 440"],
  },
  {
    title: "Design",
    copy: "I turn the brief into user flows, wireframes, and prototypes. Layout, typography, and visual identity come together before I move into development.",
    art: <Interface stage="design" />,
    curve: ["M500 0 C422 144 206 195 -60 184 C-326 173 -1700 129 -1700 223", "M-1700 223 C-1700 317 -265 263 -58 263 C149 263 314 290 500 440"],
  },
  {
    title: "Develop",
    copy: "I build responsive websites and web applications with reusable interfaces and the integrations they need. Each interaction is shaped around how people will use the product.",
    art: <Interface stage="develop" />,
    curve: ["M500 0 C686 150 858 178 1060 150 C1262 122 2700 80 2700 193", "M2700 193 C2700 306 1270 263 1060 274 C850 285 630 280 500 440"],
  },
  {
    title: "Deploy",
    copy: "I test the experience across screen sizes, check the details, and prepare it for launch. Performance, accessibility, and SEO foundations are part of the process.",
    art: <Interface stage="deploy" />,
    curve: ["M500 0 C370 160 210 405 -48 366 C-306 327 -1700 312 -1700 177", "M-1700 177 C-1700 42 213 -56 318 134 C399 281 303 381 500 440"],
  },
  {
    title: "Refine & Repeat",
    copy: "After launch, I use feedback to improve the experience and plan the next iteration. I keep refining the product as new needs and ideas take shape.",
    art: <Refinement />,
    curve: ["M500 0 C697 59 924 -1 924 172 C924 424 414 304 104 408 C44 428 0 436 -48 436 H-1700"],
  },
];

// On phones the ribbon crosses behind the artwork, leaving the opposite
// side open for the next step's heading and copy.
const mobileCurves = [
  ["M-140 6 H-30 C240 6 500 36 500 163", "M500 163 C500 389 4 312 4 600"],
  ["M4 0 C4 205 -140 214 -140 315", "M-140 315 C-140 416 356 308 356 600"],
  ["M356 0 C356 175 500 165 500 341", "M500 341 C500 542 4 445 4 600"],
  ["M4 0 C4 179 -76 562 153 562 C325 562 500 306 500 600"],
  ["M500 0 C500 170 359 193 332 358 C310 492 212 574 34 574 H-140"],
];

// Shadow centers and radii in the same SVG coordinates as the curves.
// Only the crossing and screen edge cast shadows, never the stroke ends.
const contactShadows = {
  wide: { crossing: "translate(560 202) scale(140 106)", front: "translate(790 306) scale(200 101)" },
  side: { front: "translate(233 486) scale(116 56)" },
};

// A feathered band around each device, in the ribbon's viewBox.
// The research notes instead mask the backdrop with their own tilted edges.
// The two masks blend sharp and blurred copies of the same moving stroke.
const crossings = {
  wide: [
    null,
    [290, 220, 280, 188, -5],
    [730, 220, 280, 188, 4],
    [290, 220, 280, 188, 0],
  ],
  side: [
    null,
    [180, 416, 274, 184, -5],
    [166, 416, 274, 184, 4],
    [169, 416, 274, 184, 0],
  ],
};

function CrossingMasks({ id, bounds }) {
  const [x, y, width, height, angle] = bounds;
  return ["sharp", "soft"].map(layer => (
    <mask id={`${id}-${layer}`} key={layer} maskUnits="userSpaceOnUse" x="-500" y="-50" width="2000" height="700">
      {layer === "sharp" && <rect x="-500" y="-50" width="2000" height="700" fill="white" />}
      <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx="15"
        transform={`rotate(${angle} ${x} ${y})`} fill="none" stroke={layer === "sharp" ? "black" : "white"}
        strokeWidth="23" filter="blur(4px)" />
    </mask>
  ));
}

// Curves meet at the same point and tangent on adjacent rows. Where the
// ribbon changes depth, start a new stroke at the bend, outside the artwork.
function Ribbon({ index, mobile = false }) {
  const layout = mobile ? "side" : "wide";
  const curves = mobile ? mobileCurves[index] : steps[index].curve;
  const layer = index === 2 ? "front" : index === 0 && !mobile ? "crossing" : undefined;
  const base = `workflow-${layout}-${index}`;
  const stroke = `url(#workflow-${layout}-light)`;
  const crossing = crossings[layout][index];
  return curves.map((curve, part) => {
    const id = `${base}-${part}`;
    return (
      <svg key={part} className={`workflow__ribbon workflow__ribbon--${layout}`}
        data-layer={part ? layer : undefined}
        viewBox={mobile ? "0 0 360 600" : "0 0 1000 440"} preserveAspectRatio="none"
        fill="none" strokeLinecap="round" strokeWidth={mobile ? 22 : 17}
        stroke={crossing ? "none" : stroke} aria-hidden="true" focusable="false">
        {part > 0 && layer && (
          <use href={`#${id}`} y="4" stroke={`url(#workflow-${layout}-${layer}-shadow)`} filter="blur(4px)" />
        )}
        <path id={id} data-workflow-path="" d={curve}
          pathLength="1" strokeDasharray="1 2" strokeDashoffset="0" />
        {crossing && (
          <g stroke={stroke} style={{ isolation: "isolate" }}>
            <use href={`#${id}`} mask={`url(#${base}-sharp)`} />
            <use href={`#${id}`} mask={`url(#${base}-soft)`} filter="blur(2.8px)" style={{ mixBlendMode: "plus-lighter" }} />
          </g>
        )}
      </svg>
    );
  });
}

function RibbonLighting() {
  return (
    <svg width="0" height="0" className="workflow__defs" aria-hidden="true" focusable="false">
      <defs>
        {Object.entries(crossings).map(([layout, positions]) =>
          positions.map((bounds, index) => bounds && (
            <CrossingMasks key={index} id={`workflow-${layout}-${index}`} bounds={bounds} />
          ))
        )}
        <linearGradient id="workflow-wide-light" gradientUnits="userSpaceOnUse" x2="1000">
          <stop stopColor="#ff8146" />
          <stop offset=".15" stopColor="#f34a12" />
          <stop offset=".32" stopColor="#c8380b" />
          <stop offset=".5" stopColor="#f5561b" />
          <stop offset=".63" stopColor="#d73f1b" />
          <stop offset=".82" stopColor="#ff6027" />
          <stop offset=".95" stopColor="#ff8246" />
        </linearGradient>
        <linearGradient id="workflow-side-light" gradientUnits="userSpaceOnUse" x2="360">
          <stop stopColor="#f6571c" />
          <stop offset=".42" stopColor="#d73f1b" />
          <stop offset="1" stopColor="#ff6526" />
        </linearGradient>
        {Object.entries(contactShadows).map(([layout, layers]) =>
          Object.entries(layers).map(([layer, transform]) => (
            <radialGradient key={layer} id={`workflow-${layout}-${layer}-shadow`}
              gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={transform}>
              <stop offset=".4" stopColor="#6c2503" stopOpacity=".33" />
              <stop offset="1" stopColor="#6c2503" stopOpacity="0" />
            </radialGradient>
          ))
        )}
      </defs>
    </svg>
  );
}

export function Workflow() {
  return (
    <section aria-labelledby="workflow-title" className="workflow shell mt-24 md:mt-40">
      <p className="label flex gap-4 pt-3">
        <span className="text-signal">A–07</span>
        <span>How I work</span>
      </p>
      <h2 id="workflow-title" className="display mt-10 text-display-xl md:mt-16">
        From an idea<br />to launch.
      </h2>
      <RibbonLighting />
      <ol className="workflow__steps" data-workflow="">
        {steps.map(({ title, copy, art }, index) => (
          <li key={title} className="workflow__step">
            <Ribbon index={index} />
            <Ribbon index={index} mobile />
            <div className="workflow__copy">
              <p className="label text-signal">0{index + 1}</p>
              <h3 className="display mt-3 text-display-md">{title}</h3>
              <p className="mt-4 max-w-md text-lg leading-[1.3] tracking-[-0.015em] text-graphite">{copy}</p>
            </div>
            <div className="workflow__art" aria-hidden="true">
              <div className="workflow__visual">{art}</div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
