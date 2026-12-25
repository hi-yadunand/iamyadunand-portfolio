import { BlurReveal } from "@/components/ui/blur-reveal";

export function PageIntro({ title, label, description, children }) {
  return (
    <section data-nav-intro="" className="page-intro">
      <div className="shell">
        <BlurReveal as="h1" waitForPreloader className="display text-display-2xl">{title}</BlurReveal>
        <div data-load="" className="block-gap grid gap-4 md:grid-cols-12">
          <p className="label md:col-span-6">{label}</p>
          <p className="type-lead measure md:col-span-6">{description}</p>
        </div>
      </div>
      <div className="block-gap">{children}</div>
    </section>
  );
}
