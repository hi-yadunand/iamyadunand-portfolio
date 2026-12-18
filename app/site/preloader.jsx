function Block({ width = "100%", height = "1rem" }) {
  return <div className="skeleton-block" style={{ width, height }} />;
}

function TextLines() {
  return (
    <div className="skeleton-lines">
      <Block />
      <Block width="94%" />
      <Block width="62%" />
    </div>
  );
}

function PageSkeleton({ page }) {
  if (page === "home") {
    return (
      <>
        <div className="skeleton-hero">
          <div className="helix-hero__title skeleton-greeting">
            <Block width="2.8em" height=".79em" />
            <Block width=".66em" height=".79em" />
            <Block width="4.1em" height=".79em" />
          </div>
        </div>
        <div className="helix-hero__footer shell">
          <Block width="16rem" />
          <Block width="7rem" />
        </div>
      </>
    );
  }

  if (page === "contact") {
    return (
      <div className="contact-layout">
        <div className="contact-intro">
          <div className="skeleton-contact-title">
            <Block width="5em" height=".85em" />
            <Block width="3.6em" height=".85em" />
          </div>
          <div className="mt-8"><TextLines /></div>
          <div className="contact-intro__person">
            <div className="skeleton-block contact-intro__portrait" />
            <Block width="14rem" />
          </div>
        </div>
        <div className="contact-form">
          {[1, 2, 3, 4, 5].map(field => (
            <div key={field}>
              <Block width="12rem" />
              <div className="mt-4"><Block height="2.5rem" /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === "privacy") {
    return (
      <div className="shell pt-32 md:pt-40">
        <Block width="13rem" />
        <div className="mt-6 text-display-lg"><Block width="3em" height=".85em" /></div>
        {[1, 2, 3].map(section => (
          <div className="mt-10 max-w-2xl" key={section}>
            <Block width="15rem" height="2rem" />
            <div className="mt-4"><TextLines /></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="pt-28 md:pt-36">
      <div className="shell">
        <div className="text-display-2xl">
          <Block width={page === "work" ? "5.6em" : "4em"} height=".9em" />
        </div>
        <div className="mt-8 grid gap-4 pt-3 md:mt-12 md:grid-cols-12">
          <div className="md:col-span-6"><Block width="6rem" /></div>
          <div className="max-w-xl md:col-span-6"><TextLines /></div>
        </div>
      </div>
      <div className="skeleton-media mt-10 md:mt-16">
        {page === "work" && <div className="skeleton-block" />}
      </div>
    </div>
  );
}

export function Preloader({ page }) {
  return (
    <div data-preloader={page} aria-hidden="true">
      <div className="skeleton">
        <div className="skeleton-nav" />
        <PageSkeleton page={page} />
      </div>
    </div>
  );
}
