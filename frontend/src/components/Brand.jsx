import crest from '../assets/bellmont-crest.svg'

export default function Brand({ variant = 'horizontal' }) {

  return (
    <div className={`brand brand--${variant}`}>

      <img
        src={crest}
        className="brand-crest"
        alt="Brasão da Universidade de Bellmont"
      />

      <div className="brand-wordmark">

        <span className="brand-university">
          Universidade de
        </span>

        <span className="brand-name">
          Bellmont
        </span>

        <span className="brand-rule" />

        <span className="brand-motto">
          Scientia et Integritas
        </span>

      </div>
    </div>
  )
}