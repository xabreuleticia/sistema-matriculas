import { useState } from 'react'
import { api } from '../api'

import Brand from '../components/Brand'
import Icon from '../components/Icon'

export default function Login({ onLogin }) {

  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function entrar(evento) {

    evento.preventDefault()

    setErro('')
    setCarregando(true)

    try {

      const bytes = new TextEncoder()
        .encode(`${login}:${senha}`)

      const credenciais = btoa(
        String.fromCharCode(...bytes)
      )

      const usuario = await api(
        '/auth/login',
        credenciais
      )

      onLogin({ usuario, credenciais })

    } catch (e) {

      setErro(e.message)

    } finally {

      setCarregando(false)

    }
  }

  return (

    <div className="login-layout">

      <section className="login-institution">

        <div className="login-institution-frame" />

        <div className="login-institution-content">

          <Brand variant="vertical" />

          <div className="institution-ornament">
            <span />
            <Icon name="shield" size={18} />
            <span />
          </div>

          <p className="institution-values">
            Tradição · Conhecimento · Integridade · Excelência
          </p>

        </div>

        <div className="institution-footer">
          Universidade de Bellmont
        </div>

      </section>

      <section className="login-access">

        <div className="login-access-content">

          <p className="eyebrow">
            Acesso institucional
          </p>

          <h1 className="login-title">
            Portal Acadêmico
          </h1>

          <div className="gold-divider" />

          <p className="login-description">

            Bem-vindo à Universidade de Bellmont.

            Acesse sua conta para utilizar o sistema de matrículas.

          </p>

          <form className="login-form" onSubmit={entrar}>

            <label>

              Usuário

              <div className="input-with-icon">

                <Icon name="user" />

                <input
                  value={login}
                  onChange={e => setLogin(e.target.value)}
                  placeholder="Digite seu usuário"
                  autoComplete="username"
                  required
                />

              </div>

            </label>

            <label>

              Senha

              <div className="input-with-icon">

                <Icon name="lock" />

                <input
                  type="password"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                />

              </div>

            </label>

            {erro && (

              <div className="erro" role="alert">

                <Icon name="info" />

                {erro}

              </div>

            )}

            <button
              className="btn btn-primary login-submit"
              disabled={carregando}
            >

              {carregando
                ? 'Acessando...'
                : 'Acessar portal'}

              <Icon name="arrow" />

            </button>

          </form>

          <div className="login-access-footer">

            <div className="institution-ornament">

              <span />

              <span className="ornament-symbol">✦</span>

              <span />

            </div>

            <p>
              Sistema de Matrículas
            </p>

            <small>

              © {new Date().getFullYear()}
              {' '}Universidade de Bellmont

            </small>

          </div>

        </div>

      </section>

    </div>

  )
}