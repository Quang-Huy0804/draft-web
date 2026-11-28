export default function BrandIdentity() {
  return (
    <>
      <div className="header-logo-wrap">
        <svg className="header-logo" width="32" height="35" viewBox="8 0 112 128" fill="var(--brand-ink, #f5e8c7)" aria-hidden="true">
          <use href="/icon.svg#brand-mark" />
        </svg>
      </div>
      <div className="brand-text">
        <span className="brand-title">Bát Tràng</span>
        <span className="brand-subtitle">— LÀNG GỐM —</span>
      </div>
    </>
  );
}
