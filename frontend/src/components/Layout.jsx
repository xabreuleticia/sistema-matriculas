import { useState } from 'react'
import Brand from './Brand'
import Icon from './Icon'

const perfis = {
  SECRETARIA: 'Secretaria Acadêmica',
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor'
}

const menus = {
  SECRETARIA: [
    { id: 'usuarios', titulo: 'Usuários', icon: 'users' },
    { id: 'cursos', titulo: 'Cursos', icon: 'graduation' },
    { id: 'semestres', titulo: 'Semestres', icon: 'calendar' },
    { id: 'disciplinas', titulo: 'Disciplinas', icon: 'book' },
    { id: 'cobrancas', titulo: 'Cobranças', icon: 'document' }
  ],

  ALUNO: [
    { id: 'disciplinas', titulo: 'Disciplinas disponíveis', icon: 'book' },
    { id: 'matriculas', titulo: 'Minhas matrículas', icon: 'list' }
  ],

  PROFESSOR: [
    { id: 'disciplinas', titulo: 'Minhas disciplinas', icon: 'book' }
  ]
}

export default function Layout({
  usuario,
  aba,
  onNavigate,
  onLogout,
  children
}) {

  const [menuAberto, setMenuAberto] = useState(false)

  const menu = menus[usuario.perfil] || []

  function navegar(id) {
    onNavigate(id)
    setMenuAberto(false)
  }

  const iniciais = usuario.nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palavra => palavra[0])
    .join('')
    .toUpperCase()

  return (
    <div className="app-shell">

      <header className="topbar">

        <div className="topbar-brand">

          <button
            className="mobile-menu-button"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label="Abrir ou fechar menu"
            aria-expanded={menuAberto}
          >
            <Icon name="menu" size={24} />
          </button>

          <Brand />

          <span className="topbar-separator" />

          <span className="topbar-title">
            Portal Acadêmico
          </span>

        </div>

        <div className="topbar-user">

          <div className="user-avatar">
            {iniciais}
          </div>

          <div className="user-information">
            <strong>{usuario.nome}</strong>
            <span>{perfis[usuario.perfil]}</span>
          </div>

        </div>

      </header>

      <div className="app-body">

        {menuAberto && (
          <button
            className="sidebar-overlay"
            onClick={() => setMenuAberto(false)}
            aria-label="Fechar menu"
          />
        )}

        <aside
          className={`sidebar ${menuAberto ? 'sidebar--open' : ''}`}
        >

          <div className="sidebar-heading">

            <span className="sidebar-kicker">
              Ambiente institucional
            </span>

            <h2>{perfis[usuario.perfil]}</h2>

          </div>

          <div className="sidebar-divider" />

          <nav className="sidebar-navigation"
            aria-label="Navegação principal">

            {menu.map(item => (

              <button
                key={item.id}
                className={`sidebar-link ${
                  aba === item.id ? 'sidebar-link--active' : ''
                }`}
                onClick={() => navegar(item.id)}
                aria-current={aba === item.id ? 'page' : undefined}
              >

                <Icon name={item.icon} size={21} />

                <span>{item.titulo}</span>

              </button>

            ))}

          </nav>

          <div className="sidebar-bottom">

            <div className="sidebar-divider" />

            <button
              className="sidebar-link sidebar-logout"
              onClick={onLogout}
            >

              <Icon name="logout" size={21} />

              <span>Sair do portal</span>

            </button>

            <p className="sidebar-motto">
              Scientia et Integritas
            </p>

          </div>

        </aside>

        <div className="workspace">

          <main className="main-content">
            {children}
          </main>

          <footer className="app-footer">

            <span>
              © {new Date().getFullYear()} Universidade de Bellmont
            </span>

            <span>
              Portal Acadêmico
            </span>

          </footer>

        </div>

      </div>

    </div>
  )
}