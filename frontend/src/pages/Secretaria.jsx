import { useEffect, useState } from 'react'

import { api } from '../api'

import PageHero from '../components/PageHero'
import Icon from '../components/Icon'

const formularios = {

  usuarios: {
    nome: '',
    login: '',
    senha: '',
    perfil: 'ALUNO'
  },

  cursos: {
    nome: '',
    creditos: ''
  },

  semestres: {
    nome: '',
    inicioMatriculas: '',
    fimMatriculas: ''
  },

  disciplinas: {
    nome: '',
    cursoId: '',
    semestreId: '',
    professorId: ''
  }

}

const secoes = {

  usuarios: {
    titulo: 'Gestão de usuários',
    descricao: 'Gerencie os membros da comunidade acadêmica.',
    cadastro: 'Cadastrar usuário',
    lista: 'Comunidade acadêmica',
    icon: 'users'
  },

  cursos: {
    titulo: 'Gestão de cursos',
    descricao: 'Organize os cursos e seus respectivos créditos.',
    cadastro: 'Cadastrar curso',
    lista: 'Cursos cadastrados',
    icon: 'graduation'
  },

  semestres: {
    titulo: 'Gestão de semestres',
    descricao: 'Defina e acompanhe os períodos de matrículas.',
    cadastro: 'Cadastrar semestre',
    lista: 'Semestres acadêmicos',
    icon: 'calendar'
  },

  disciplinas: {
    titulo: 'Gestão de disciplinas',
    descricao: 'Organize o currículo acadêmico de cada semestre.',
    cadastro: 'Cadastrar disciplina',
    lista: 'Disciplinas cadastradas',
    icon: 'book'
  },

  cobrancas: {
    titulo: 'Registros de cobrança',
    descricao: 'Acompanhe as notificações enviadas ao sistema de cobranças.',
    lista: 'Notificações registradas',
    icon: 'document'
  }

}

const perfis = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  SECRETARIA: 'Secretaria'
}

function Status({ valor }) {

  const rotulos = {

    ALUNO: 'Aluno',
    PROFESSOR: 'Professor',
    SECRETARIA: 'Secretaria',

    PENDENTE: 'Pendente',
    ATIVA: 'Ativa',
    CANCELADA: 'Cancelada',

    NOTIFICADA: 'Notificada',

    ABERTO: 'Aberto',
    FECHADO: 'Fechado',
    ENCERRADO: 'Encerrado',
    AGUARDANDO: 'Aguardando'

  }

  return (

    <span className={`status status--${valor.toLowerCase()}`}>

      {rotulos[valor] || valor}

    </span>

  )
}

function formatarData(data) {

  if (!data) return '—'

  const partes = data.split('-')

  return `${partes[2]}/${partes[1]}/${partes[0]}`

}

function hojeBrasil() {

  return new Intl.DateTimeFormat('sv-SE', {

    timeZone: 'America/Sao_Paulo',

    year: 'numeric',
    month: '2-digit',
    day: '2-digit'

  }).format(new Date())

}

function situacaoSemestre(semestre) {

  const hoje = hojeBrasil()

  if (semestre.encerrado) return 'ENCERRADO'

  if (hoje < semestre.inicioMatriculas) {
    return 'AGUARDANDO'
  }

  if (hoje > semestre.fimMatriculas) {
    return 'FECHADO'
  }

  return 'ABERTO'

}

export default function Secretaria({ credenciais, aba }) {

  const [dados, setDados] = useState({

    usuarios: [],
    cursos: [],
    semestres: [],
    disciplinas: [],
    cobrancas: []

  })

  const [form, setForm] = useState(
    formularios[aba] || {}
  )

  const [editando, setEditando] = useState(null)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)

  const secao = secoes[aba]

  async function carregar() {
    const chaves = Object.keys(secoes)
    const resultado = await Promise.all(
      chaves.map(chave => api(`/secretaria/${chave}`, credenciais))
    )
    setDados(Object.fromEntries(
      chaves.map((chave, i) => [chave, resultado[i]])
    ))
  }

  useEffect(() => {

    let ativo = true

    async function carregar() {
      const chaves = Object.keys(secoes)
      const resultado = await Promise.all(
        chaves.map(chave => api(`/secretaria/${chave}`, credenciais))
      )

      if (ativo) {
        setDados(Object.fromEntries(
          chaves.map((chave, i) => [chave, resultado[i]])
        ))
      }
    }

    carregar()
      .catch(e => {
        if (ativo) setErro(e.message)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }

  }, [credenciais])

  function alterar(campo, valor) {

    setForm(anterior => ({

      ...anterior,

      [campo]: valor

    }))

  }

  function limparFormulario() {

    setForm(formularios[aba] || {})

    setEditando(null)

  }

  async function salvar(evento) {

    evento.preventDefault()

    setErro('')
    setMensagem('')
    setSalvando(true)

    try {

      const corpo = { ...form }

      if (aba === 'cursos') {

        corpo.creditos = Number(corpo.creditos)

      }

      const caminho = `/secretaria/${aba}` +
        (editando ? `/${editando}` : '')

      await api(

        caminho,

        credenciais,

        editando ? 'PUT' : 'POST',

        corpo

      )

      setMensagem(

        editando
          ? 'Registro atualizado com sucesso.'
          : 'Registro cadastrado com sucesso.'

      )

      limparFormulario()

      await carregar()

    } catch (e) {

      setErro(e.message)

    } finally {

      setSalvando(false)

    }

  }

  function editar(item) {

    setEditando(item.id)

    setForm({

      ...formularios[aba],

      ...item,

      senha: ''

    })

    setErro('')
    setMensagem('')

    window.scrollTo({

      top: 0,
      behavior: 'smooth'

    })

  }

  async function encerrar(id) {

    const confirmado = window.confirm(

      'Deseja encerrar este período de matrículas? ' +
      'Disciplinas com menos de três alunos serão canceladas.'

    )

    if (!confirmado) return

    setErro('')
    setMensagem('')
    setSalvando(true)

    try {

      await api(

        `/secretaria/semestres/${id}/encerrar`,

        credenciais,

        'PUT'

      )

      setMensagem(
        'Período de matrículas encerrado com sucesso.'
      )

      await carregar()

    } catch (e) {

      setErro(e.message)

    } finally {

      setSalvando(false)

    }

  }

  function nome(lista, id) {

    return lista.find(item => item.id === id)?.nome
      || 'Não encontrado'

  }

  function campo(
    chave,
    rotulo,
    tipo = 'text',
    desabilitado = false,
    obrigatorio = true
  ) {

    return (

      <label>

        {rotulo}

        <input

          type={tipo}

          value={form[chave] ?? ''}

          onChange={e => alterar(chave, e.target.value)}

          disabled={desabilitado}

          required={obrigatorio}

          min={tipo === 'number' ? 1 : undefined}

          step={tipo === 'number' ? 1 : undefined}

        />

      </label>

    )

  }

  function selecao(
    chave,
    rotulo,
    opcoes,
    desabilitado = false
  ) {

    return (

      <label>

        {rotulo}

        <select

          value={form[chave] ?? ''}

          onChange={e => alterar(chave, e.target.value)}

          disabled={desabilitado}

          required

        >

          <option value="">
            Selecione
          </option>

          {opcoes.map(opcao => (

            <option

              key={opcao.id}

              value={opcao.id}

            >

              {opcao.nome}

            </option>

          ))}

        </select>

      </label>

    )

  }

  function renderizarFormulario() {

    switch (aba) {

      case 'usuarios':

        return (

          <>

            {campo('nome', 'Nome completo')}

            {campo(
              'login',
              'Usuário de acesso',
              'text',
              Boolean(editando)
            )}

            {campo(
              'senha',
              editando
                ? 'Nova senha (opcional)'
                : 'Senha',
              'password',
              false,
              !editando
            )}

            {selecao(
              'perfil',
              'Perfil acadêmico',
              Object.entries(perfis).map(([id, nome]) => ({
                id,
                nome
              })),
              Boolean(editando)
            )}

          </>

        )

      case 'cursos':

        return (

          <>

            {campo('nome', 'Nome do curso')}

            {campo('creditos', 'Total de créditos', 'number')}

          </>

        )

      case 'semestres':

        return (

          <>

            {campo('nome', 'Identificação do semestre (ex.: 2027/1)')}

            {campo(
              'inicioMatriculas',
              'Início das matrículas',
              'date'
            )}

            {campo(
              'fimMatriculas',
              'Fim das matrículas',
              'date'
            )}

          </>

        )

      case 'disciplinas':

        return (

          <>

            {campo('nome', 'Nome da disciplina')}

            {selecao(
              'cursoId',
              'Curso',
              dados.cursos,
              Boolean(editando)
            )}

            {selecao(
              'semestreId',
              'Semestre',
              dados.semestres.filter(s => !s.encerrado),
              Boolean(editando)
            )}

            {selecao(
              'professorId',
              'Professor responsável',
              dados.usuarios.filter(
                u => u.perfil === 'PROFESSOR'
              )
            )}

          </>

        )

      default:

        return null

    }

  }

  function botaoEditar(item, bloqueado = false) {

    return (

      <button

        className="btn btn-outline btn-small"

        disabled={bloqueado || salvando}

        onClick={() => editar(item)}

      >

        <Icon name="edit" size={15} />

        Editar

      </button>

    )

  }

  function renderizarTabela() {

    let colunas = []
    let linhas = []

    switch (aba) {

      case 'usuarios':

        colunas = ['Nome', 'Usuário', 'Perfil', 'Ações']

        linhas = dados.usuarios.map(u => [

          <strong>{u.nome}</strong>,

          u.login,

          <Status valor={u.perfil} />,

          botaoEditar(u)

        ])

        break

      case 'cursos':

        colunas = ['Nome do curso', 'Créditos']

        linhas = dados.cursos.map(c => [

          <strong>{c.nome}</strong>,

          c.creditos

        ])

        break

      case 'semestres':

        colunas = [

          'Semestre',
          'Início',
          'Fim',
          'Situação',
          'Ações'

        ]

        linhas = dados.semestres.map(s => [

          <strong>{s.nome}</strong>,

          formatarData(s.inicioMatriculas),

          formatarData(s.fimMatriculas),

          <Status valor={situacaoSemestre(s)} />,

          <button

            className="btn btn-outline btn-small"

            disabled={
              s.encerrado ||
              salvando ||
              hojeBrasil() <= s.fimMatriculas
            }

            onClick={() => encerrar(s.id)}

          >

            <Icon name="check" size={15} />

            Encerrar

          </button>

        ])

        break

      case 'disciplinas':

        colunas = [

          'Disciplina',
          'Curso',
          'Semestre',
          'Professor',
          'Status',
          'Ações'

        ]

        linhas = dados.disciplinas.map(d => [

          <strong>{d.nome}</strong>,

          nome(dados.cursos, d.cursoId),

          nome(dados.semestres, d.semestreId),

          nome(dados.usuarios, d.professorId),

          <Status valor={d.status} />,

          botaoEditar(

            d,

            dados.semestres.some(
              s => s.id === d.semestreId && s.encerrado
            )

          )

        ])

        break

      case 'cobrancas':

        colunas = [

          'Aluno',
          'Semestre',
          'Disciplinas',
          'Data da notificação',
          'Status'

        ]

        linhas = dados.cobrancas.map(c => [

          <strong>{nome(dados.usuarios, c.alunoId)}</strong>,

          nome(dados.semestres, c.semestreId),

          c.disciplinasIds.map(id =>
            nome(dados.disciplinas, id)
          ).join(', ') || '—',

          new Date(c.dataNotificacao)
            .toLocaleString('pt-BR'),

          <Status valor={c.status} />

        ])

        break

    }

    if (linhas.length === 0) {

      return (

        <div className="empty-state">

          <div className="empty-icon">

            <Icon name={secao.icon} size={32} />

          </div>

          <h3>Nenhum registro encontrado</h3>

          <p>
            Os registros serão apresentados aqui.
          </p>

        </div>

      )

    }

    return (

      <div className="tabela-responsiva">

        <table>

          <thead>

            <tr>

              {colunas.map(coluna => (

                <th key={coluna}>
                  {coluna}
                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {linhas.map((linha, i) => (

              <tr key={i}>

                {linha.map((valor, j) => (

                  <td key={j}>
                    {valor}
                  </td>

                ))}

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    )

  }

  if (!secao) return null

  return (

    <>

      <PageHero

        secao="Secretaria Acadêmica"

        titulo={secao.titulo}

        descricao={secao.descricao}

      />

      {erro && (

        <div className="erro" role="alert">

          <Icon name="info" />

          {erro}

        </div>

      )}

      {mensagem && (

        <div className="sucesso" role="status">

          <Icon name="check" />

          {mensagem}

        </div>

      )}

      {carregando ? (

        <div className="card loading-state">

          Carregando informações acadêmicas...

        </div>

      ) : (

        <>

          {aba !== 'cobrancas' && (

            <section className="card">

              <div className="card-header">

                <div className="card-heading">

                  <div className="section-icon">

                    <Icon name={editando ? 'edit' : 'plus'} />

                  </div>

                  <div>

                    <h2>

                      {editando
                        ? 'Editar registro'
                        : secao.cadastro}

                    </h2>

                    <p>
                      Preencha as informações abaixo.
                    </p>

                  </div>

                </div>

              </div>

              <form onSubmit={salvar}>

                <div className="form-grid">

                  {renderizarFormulario()}

                </div>

                <div className="acoes">

                  <button

                    className="btn btn-primary"

                    disabled={salvando}

                  >

                    <Icon name={editando ? 'check' : 'plus'} />

                    {salvando
                      ? 'Salvando...'
                      : editando
                        ? 'Salvar alterações'
                        : 'Cadastrar'}

                  </button>

                  {editando && (

                    <button

                      type="button"

                      className="btn btn-outline"

                      onClick={limparFormulario}

                      disabled={salvando}

                    >

                      Cancelar

                    </button>

                  )}

                </div>

              </form>

            </section>

          )}

          <section className="card card-table">

            <div className="card-header">

              <div className="card-heading">

                <div className="section-icon">

                  <Icon name={secao.icon} />

                </div>

                <div>

                  <h2>{secao.lista}</h2>

                  <p>

                    {dados[aba].length} registro(s)

                  </p>

                </div>

              </div>

            </div>

            {renderizarTabela()}

          </section>

        </>

      )}

    </>

  )

}
