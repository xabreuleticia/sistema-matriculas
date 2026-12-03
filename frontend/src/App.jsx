import { useState } from 'react'

import Login from './pages/Login'
import Secretaria from './pages/Secretaria'
import Aluno from './pages/Aluno'
import Professor from './pages/Professor'
import Layout from './components/Layout'

export default function App() {

  const [sessao, setSessao] = useState(null)
  const [aba, setAba] = useState('')

  function realizarLogin(novaSessao) {

    const perfil = novaSessao.usuario.perfil

    setAba(
      perfil === 'SECRETARIA'
        ? 'usuarios'
        : 'disciplinas'
    )

    setSessao(novaSessao)
  }

  function sair() {
    setSessao(null)
    setAba('')
  }

  if (!sessao) {

    return <Login onLogin={realizarLogin} />

  }

  const { usuario, credenciais } = sessao

  return (

    <Layout
      usuario={usuario}
      aba={aba}
      onNavigate={setAba}
      onLogout={sair}
    >

      {usuario.perfil === 'SECRETARIA' && (

        <Secretaria
          key={aba}
          credenciais={credenciais}
          aba={aba}
        />

      )}

      {usuario.perfil === 'ALUNO' && (

        <Aluno
          credenciais={credenciais}
          aba={aba}
          onNavigate={setAba}
        />

      )}

      {usuario.perfil === 'PROFESSOR' && (

        <Professor
          credenciais={credenciais}
        />

      )}

    </Layout>

  )
}
