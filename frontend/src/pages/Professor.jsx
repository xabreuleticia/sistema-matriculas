import { useEffect, useState } from 'react'

import { api } from '../api'

import PageHero from '../components/PageHero'
import Icon from '../components/Icon'

const statusDisciplina = {

  PENDENTE: 'Pendente',

  ATIVA: 'Ativa',

  CANCELADA: 'Cancelada'

}

export default function Professor({ credenciais }) {

  const [disciplinas, setDisciplinas] = useState([])
  const [disciplinaId, setDisciplinaId] = useState('')
  const [resultadoAlunos, setResultadoAlunos] = useState({
    disciplinaId: '',
    alunos: []
  })
  const alunos = resultadoAlunos.disciplinaId === disciplinaId
    ? resultadoAlunos.alunos
    : []

  const [erro, setErro] = useState('')

  const [carregando, setCarregando] = useState(true)
  const [carregandoAlunos, setCarregandoAlunos] = useState(false)

  useEffect(() => {

    let ativo = true

    api('/professor/disciplinas', credenciais)

      .then(resultado => {

        if (ativo) {

          setDisciplinas(resultado)

        }

      })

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

  useEffect(() => {

    let ativo = true

    if (disciplinaId) {

      api(

        `/professor/disciplinas/${disciplinaId}/alunos`,

        credenciais

      )

        .then(resultado => {

          if (ativo) {
            setResultadoAlunos({ disciplinaId, alunos: resultado })
          }

        })

        .catch(e => {

          if (ativo) setErro(e.message)

        })

        .finally(() => {

          if (ativo) setCarregandoAlunos(false)

        })

    }

    return () => {

      ativo = false

    }

  }, [disciplinaId, credenciais])

  const disciplina = disciplinas.find(

    d => d.id === disciplinaId

  )

  const percentual = Math.round(

    alunos.length / 60 * 100

  )

  return (

    <>

      <PageHero

        secao="Corpo docente"

        titulo="Minhas disciplinas"

        descricao="Consulte suas turmas e acompanhe os alunos matriculados."

      />

      {erro && (

        <div className="erro" role="alert">

          <Icon name="info" />

          {erro}

        </div>

      )}

      {carregando ? (

        <div className="card loading-state">

          Carregando disciplinas...

        </div>

      ) : (

        <>

          <section className="card">

            <div className="card-header">

              <div className="card-heading">

                <div className="section-icon">

                  <Icon name="book" />

                </div>

                <div>

                  <h2>Disciplinas vinculadas</h2>

                  <p>

                    Selecione uma disciplina para consultar sua turma.

                  </p>

                </div>

              </div>

            </div>

            <div className="form-grid">

              <label>

                Disciplina

                <select

                  value={disciplinaId}

                  onChange={e => {
                    setDisciplinaId(e.target.value)
                    setCarregandoAlunos(Boolean(e.target.value))
                    setErro('')
                  }}

                >

                  <option value="">

                    Selecione uma disciplina

                  </option>

                  {disciplinas.map(d => (

                    <option

                      key={d.id}

                      value={d.id}

                    >

                      {d.nome} — {statusDisciplina[d.status]}

                    </option>

                  ))}

                </select>

              </label>

            </div>

            {disciplina && (

              <div className="discipline-status">

                Situação da disciplina:

                <span className={`status status--${disciplina.status.toLowerCase()}`}>

                  {statusDisciplina[disciplina.status]}

                </span>

              </div>

            )}

          </section>

          {!disciplinaId && (

            <section className="card">

              <div className="empty-state">

                <div className="empty-icon">

                  <Icon name="graduation" size={38} />

                </div>

                <h3>

                  {disciplinas.length === 0

                    ? 'Nenhuma disciplina vinculada'

                    : 'Selecione uma disciplina'}

                </h3>

                <p>

                  {disciplinas.length === 0

                    ? 'As disciplinas atribuídas pela secretaria serão exibidas aqui.'

                    : 'A relação de alunos será apresentada após a seleção.'}

                </p>

              </div>

            </section>

          )}

          {disciplinaId && carregandoAlunos && (

            <div className="card loading-state">

              Carregando alunos matriculados...

            </div>

          )}

          {disciplinaId && !carregandoAlunos && (

            <>

              <div className="indicadores">

                <div className="card indicador">

                  <div className="indicador-header">

                    <div className="section-icon">

                      <Icon name="users" />

                    </div>

                    <span>Alunos matriculados</span>

                  </div>

                  <div className="indicador-number">

                    {alunos.length}

                    <span> / 60</span>

                  </div>

                  <p>

                    Total de inscrições nesta disciplina

                  </p>

                </div>

                <div className="card indicador">

                  <div className="indicador-header">

                    <div className="section-icon">

                      <Icon name="graduation" />

                    </div>

                    <span>Ocupação da turma</span>

                  </div>

                  <div className="indicador-number">

                    {percentual}

                    <span>%</span>

                  </div>

                  <div className="progress-track">

                    <div

                      className="progress-fill progress-fill--gold"

                      style={{

                        width: `${Math.min(100, percentual)}%`

                      }}

                    />

                  </div>

                  <p>

                    Capacidade máxima de 60 alunos

                  </p>

                </div>

              </div>

              <section className="card card-table">

                <div className="card-header">

                  <div className="card-heading">

                    <div className="section-icon">

                      <Icon name="users" />

                    </div>

                    <div>

                      <h2>Relação de alunos</h2>

                      <p>{disciplina?.nome}</p>

                    </div>

                  </div>

                </div>

                {alunos.length === 0 ? (

                  <div className="empty-state">

                    <div className="empty-icon">

                      <Icon name="users" size={34} />

                    </div>

                    <h3>Nenhum aluno matriculado</h3>

                    <p>

                      Os alunos inscritos nesta disciplina serão exibidos aqui.

                    </p>

                  </div>

                ) : (

                  <div className="tabela-responsiva">

                    <table>

                      <thead>

                        <tr>

                          <th>Nome completo</th>

                          <th>Usuário</th>

                          <th>Tipo de matrícula</th>

                        </tr>

                      </thead>

                      <tbody>

                        {alunos.map(a => (

                          <tr key={a.id}>

                            <td>

                              <div className="student-name">

                                <div className="student-avatar">

                                  {a.nome.charAt(0).toUpperCase()}

                                </div>

                                <strong>{a.nome}</strong>

                              </div>

                            </td>

                            <td>{a.login}</td>

                            <td>

                              <span className={`status status--${a.tipo.toLowerCase()}`}>

                                {a.tipo === 'OBRIGATORIA'

                                  ? 'Obrigatória'

                                  : 'Optativa'}

                              </span>

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                )}

              </section>

            </>

          )}

        </>

      )}

    </>

  )

}
