export function ButtonLabel({ children }) {
  return (
    <>
      <span className="button-surface" aria-hidden="true">
        <span className="button-sheet" />
        <span className="button-glass">
          <span className="button-glow" />
        </span>
      </span>
      <span className="button-label" data-size={children}>
        <span className="button-mask">
          <span className="button-line">{children}</span>
        </span>
      </span>
    </>
  );
}
