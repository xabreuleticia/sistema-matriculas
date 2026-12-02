export default function PageHero({
  secao,
  titulo,
  descricao,
  children
}) {

  return (
    <section className="page-hero">

      <div className="page-breadcrumb">
        Portal Acadêmico
        <span>/</span>
        {secao}
      </div>

      <div className="page-hero-content">

        <div>

          <p className="eyebrow">{secao}</p>

          <h1>{titulo}</h1>

          {descricao && (
            <p className="page-description">
              {descricao}
            </p>
          )}

        </div>

        {children && (
          <div className="page-hero-actions">
            {children}
          </div>
        )}

      </div>

      <div className="page-hero-line" />

    </section>
  )
}