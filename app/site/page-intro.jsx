import { TitleReveal } from "@/components/ui/title-reveal";

export function PageIntro({ title, label, description, children }) {
  return (
    <section data-nav-intro="" className="pt-28 md:pt-36">
      <div className="shell">
        <TitleReveal as="h1" entrance className="display text-display-2xl">{title}</TitleReveal>
        <div data-load="" className="mt-8 grid gap-4 pt-3 md:mt-12 md:grid-cols-12">
          <p className="label md:col-span-6">{label}</p>
          <p data-fade-text="" className="max-w-xl text-lg leading-[1.25] tracking-[-0.02em] md:col-span-6 md:text-xl">{description}</p>
        </div>
      </div>
      <div className="mt-10 md:mt-16">{children}</div>
    </section>
  );
}
