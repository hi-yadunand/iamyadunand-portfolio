// A single study, from the research desk to the responsive site.
const sheets = [
  { transform: "rotate(-13 142 155)", bounds: { x: 40, y: 49, width: 185, height: 206 } },
  { transform: "rotate(10 270 145)", bounds: { x: 174, y: 32, width: 184, height: 211 } },
  { transform: "rotate(-4 210 196)", bounds: { x: 127, y: 130, width: 164, height: 142 } },
];

export function ResearchNotes() {
  return (
    <svg viewBox="0 0 400 300" fill="none" className="workflow__notes">
      <defs>
        {/* Feather the combined paper silhouette in the drawing's own coordinates. */}
        <mask id="workflow-papers" maskContentUnits="objectBoundingBox">
          <g transform={`scale(${1 / 400} ${1 / 300})`} fill="white" stroke="white"
            strokeWidth="16" strokeLinejoin="round" filter="blur(5px)">
            {sheets.map(sheet => <rect key={sheet.transform} {...sheet.bounds} transform={sheet.transform} />)}
          </g>
        </mask>
        <pattern id="workflow-grid" width="11" height="11" patternUnits="userSpaceOnUse">
          <path d="M0 11V0H11" stroke="#d2d0c9" />
        </pattern>
      </defs>
      <g className="workflow__paper" transform={sheets[0].transform}>
        <rect {...sheets[0].bounds} fill="#f9f8f2" fillOpacity=".68" />
        <rect {...sheets[0].bounds} fill="url(#workflow-grid)" />
        <text x="60" y="83" fontSize="18" fill="#222">Audience</text>
        <g stroke="#333" strokeWidth="2" strokeLinecap="round">
          <path d="M59 187q20-40 49-5m-30-19c-19-10-2-41 15-22 9 11-4 28-15 22ZM104 166q19-34 42 0m-27-22c-11-6-7-25 6-25s14 26-6 25" />
          <path d="M59 210h83m-83 9h66" opacity=".4" />
        </g>
        <path d="M58 91q42-6 85 0" stroke="#f1541d" strokeWidth="3" />
      </g>
      <g className="workflow__paper" transform={sheets[1].transform}>
        <rect {...sheets[1].bounds} fill="#222" fillOpacity=".83" />
        <text x="194" y="66" fontSize="11" fill="white" letterSpacing="1">USER FLOW</text>
        <path d="M201 111h109v47h-51" stroke="#eee" strokeWidth="1.5" />
        <circle cx="201" cy="111" r="9" fill="#fc5b20" />
        <rect x="239" y="99" width="34" height="24" rx="5" fill="#222" stroke="white" />
        <path d="M310 95l16 16-16 16-16-16Z" fill="white" />
      </g>
      <g className="workflow__paper" transform={sheets[2].transform}>
        <rect {...sheets[2].bounds} fill="#ffe4be" fillOpacity=".95" />
        <path d="M171 122h84l-4 20h-85Z" fill="#f4efe1" opacity=".8" />
        <text x="146" y="180" fontSize="22" fill="#181818">Priorities</text>
        <path d="M145 187q40-7 88-2" stroke="#ef501a" strokeWidth="3" />
        <path d="M166 209h87m-87 16h66m-66 16h77" stroke="#6b5745" strokeWidth="2" />
        <path d="M145 206l5 5 9-10m-14 21 5 5 9-10m-14 21 5 5 9-10" stroke="#ce451b" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

function Wireframe() {
  return (
    <svg viewBox="0 0 480 316" fill="none" className="workflow__wire">
      <path d="M0 56H480M0 259H480" stroke="currentColor" strokeOpacity=".18" />
      <g className="workflow__details">
        <rect x="21" y="21" width="49" height="12" rx="2" fill="currentColor" fillOpacity=".37" />
        <path d="M284 27h38m14 0h34m58 0h29" stroke="currentColor" strokeOpacity=".3" strokeWidth="7" />
        <path d="M21 198h113m-113 11h76" stroke="currentColor" strokeOpacity=".23" strokeWidth="5" />
        <rect x="21" y="95" width="182" height="52" rx="3" fill="currentColor" fillOpacity=".1" />
        <path d="M236 73h220v168H236zM236 73l220 168m0-168L236 241" stroke="currentColor" strokeOpacity=".35" />
        <circle cx="42" cy="283" r="14" stroke="currentColor" strokeOpacity=".4" />
        <path d="M69 283h95m247 0h40" stroke="currentColor" strokeOpacity=".23" strokeWidth="6" />
        <g stroke="#f05420" fill="white">
          <path d="M15 89h194v64H15Z" fill="none" />
          {[15, 209].map(x => [89, 153].map(y => <rect key={x + '-' + y} x={x - 3} y={y - 3} width="6" height="6" />))}
        </g>
      </g>
    </svg>
  );
}

export function Interface({ stage }) {
  return (
    <div className={`workflow__device workflow__device--${stage}`}>
      <div className="workflow__screen">
        {stage !== "deploy" && <Wireframe />}
        {stage !== "design" && (
          <img className="workflow__preview" src="/images/project-gallery/tenorra-labs.webp"
            width="1360" height="820" loading="lazy" decoding="async" alt="" />
        )}
      </div>
      {stage === "deploy" && (
        <div className="workflow__phone">
          <img src="/images/workflow/tenorra-mobile.webp" width="504" height="984"
            loading="lazy" decoding="async" alt="" />
        </div>
      )}
    </div>
  );
}

export function Refinement() {
  return (
    <svg viewBox="0 0 240 144" fill="none">
      <path d="M22 103Q54 2 132 61T218 38" stroke="#949494" strokeDasharray="4 4" />
      <g stroke="#181818" strokeWidth="1.5">
        <path d="m77 58 109 7" />
        <circle cx="77" cy="58" r="4" fill="white" />
        <circle cx="186" cy="65" r="4" fill="white" />
      </g>
      <rect x="125" y="55" width="13" height="13" fill="white" stroke="#ef501b" strokeWidth="3" />
      <path d="m140 73 12 48 10-15 17-4Z" fill="#171717" stroke="white" strokeWidth="2" />
    </svg>
  );
}
