import { ResearchNotes, Interface, Refinement } from "./workflow-art";

const steps = [
  {
    title: "Discover",
    copy: "I start by understanding your goals, audience, and what your product needs to do. Together, we define the scope, priorities, and experience we want to create.",
    art: <ResearchNotes />,
    curve: ["M-650 62 H-48 C76 62 137 14 270 14 C520 14 512 302 775 302 C1030 302 983 48 766 48", "M766 48 C537 48 578 296 500 440"],
  },
  {
    title: "Design",
    copy: "I turn the brief into user flows, wireframes, and prototypes. Layout, typography, and visual identity come together before I move into development.",
    art: <Interface stage="design" />,
    curve: ["M500 0 C422 144 65 93 69 240 C74 390 314 290 500 440"],
  },
  {
    title: "Develop",
    copy: "I build responsive websites and web applications with reusable interfaces and the integrations they need. Each interaction is shaped around how people will use the product.",
    art: <Interface stage="develop" />,
    curve: ["M500 0 C686 150 944 54 941 204", "M941 204 C937 393 630 280 500 440"],
  },
  {
    title: "Deploy",
    copy: "I test the experience across screen sizes, check the details, and prepare it for launch. Performance, accessibility, and SEO foundations are part of the process.",
    art: <Interface stage="deploy" />,
    curve: ["M500 0 C370 160 123 546 39 235 C-38 -50 252 -41 318 134 C377 290 303 381 500 440"],
  },
  {
    title: "Refine & Repeat",
    copy: "After launch, I use feedback to improve the experience and plan the next iteration. I keep refining the product as new needs and ideas take shape.",
    art: <Refinement />,
    curve: ["M500 0 C697 59 924 -1 924 172 C924 424 330 308 37 426"],
  },
];

// The phone layout keeps the upper bends in the margin, away from the copy.
const mobileCurves = [
  ["M-120 10 H-30 C12 10 12 52 12 98 C12 164 13 197 28 267 C51 374 222 510 309 398", "M309 398 C385 300 178 251 85 345 C39 391 14 448 14 500"],
  ["M14 0 C14 190 18 319 117 358 C182 384 312 318 311 397 C310 508 14 395 14 500"],
  ["M14 0 C14 160 4 326 91 363 C179 400 338 304 338 389", "M338 389 C338 506 14 396 14 500"],
  ["M14 0 C14 210 0 424 196 461 C372 494 395 278 222 325 C112 355 14 415 14 500"],
  ["M14 0 C14 218 16 304 101 314 C208 327 327 280 327 367 C327 462 113 432 14 489"],
];

// Curves meet at the same point and tangent on adjacent rows. Where the
// ribbon changes depth, start a new stroke at the bend, outside the artwork.
function Ribbon({ index, mobile = false }) {
  const layout = mobile ? "side" : "wide";
  const curves = mobile ? mobileCurves[index] : steps[index].curve;
  return curves.map((curve, part) => (
    <svg key={part} className={`workflow__ribbon workflow__ribbon--${layout}`}
      data-layer={part ? (index === 2 ? "front" : "crossing") : undefined}
      viewBox={mobile ? "0 0 360 500" : "0 0 1000 440"} preserveAspectRatio="none"
      fill="none" strokeLinecap="round" strokeWidth={mobile ? 11 : 23}
      stroke={`url(#workflow-${layout}-light)`} aria-hidden="true" focusable="false">
      <path id={`workflow-${layout}-${index}-${part}`} data-workflow-path="" d={curve}
        pathLength="1" strokeDasharray="1 2" strokeDashoffset="0" />
      {part > 0 && (
        <g className="workflow__shadow">
          <use href={`#workflow-${layout}-${index}-${part}`} />
        </g>
      )}
    </svg>
  ));
}

function RibbonLighting() {
  return (
    <svg width="0" height="0" className="workflow__defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="workflow-wide-light" gradientUnits="userSpaceOnUse" x2="1000">
          <stop stopColor="#ff8146" />
          <stop offset=".15" stopColor="#f34a12" />
          <stop offset=".32" stopColor="#c8380b" />
          <stop offset=".5" stopColor="#f5561b" />
          <stop offset=".63" stopColor="#d73f1b" />
          <stop offset=".82" stopColor="#ff6027" />
          <stop offset=".95" stopColor="#ff8246" />
        </linearGradient>
        <linearGradient id="workflow-side-light" href="#workflow-wide-light" x2="360" />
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
