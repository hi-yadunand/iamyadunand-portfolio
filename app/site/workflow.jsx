import { WorkflowCanvas } from "./workflow-canvas";

const steps = [
  ["Discover", "We map out who will use the product and what they need to do. Then we decide what goes into the first release."],
  ["Design", "I sketch the main screens and connect them in a prototype so you can try the flow before I build it."],
  ["Develop", "I turn the prototype into responsive pages and connect the forms, data and services behind them."],
  ["Deploy", "I test the main tasks on phones and desktops, check accessibility and page speed, then take the site live."],
  ["Refine & Repeat", "We look at where people get stuck after launch. I use that feedback to decide what to change next."],
];

export function Workflow() {
  return (
    <section aria-labelledby="workflow-title" className="workflow">
      <div className="workflow__track" data-workflow="">
        <div className="workflow__stage">
          <WorkflowCanvas />
          <div className="workflow__intro">
            <p className="label flex gap-4">
              <span className="text-signal">A–05</span>
              <span>How I work</span>
            </p>
            <h2 id="workflow-title" className="display">
              <span>From an idea</span><br />
              <span>to launch.</span>
            </h2>
          </div>
        </div>
        <ol className="workflow__steps">
          {steps.map(([title, copy], index) => (
            <li key={title} className="workflow__step">
              <span className="workflow__marker" aria-hidden="true">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
