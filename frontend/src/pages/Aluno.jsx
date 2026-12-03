import { useEffect, useState } from 'react'

import { api } from '../api'

import PageHero from '../components/PageHero'
import Icon from '../components/Icon'

const tiposMatricula = {

  OBRIGATORIA: 'Obrigatória',

  OPTATIVA: 'Optativa'

}

const statusDisciplina = {

  PENDENTE: 'Pendente',

  ATIVA: 'Ativa',

  CANCELADA: 'Cancelada'

}

function formatarData(data) {

  if (!data) return '—'

  const partes = data.split('-')

  return `${partes[2]}/${partes[1]}/${partes[0]}`

}

export default function Aluno({
  credenciais,
  aba,
  onNavigate
}) {

  const [semestres, setSemestres] = useState([])
  const [cursos, setCursos] = useState([])
  const [disciplinas, setDisciplinas] = useState([])
  const [matriculas, setMatriculas] = useState([])

  const [semestreId, setSemestreId] = useState('')
  const [tipos, setTipos] = useState({})

  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  const [carregando, setCarregando] = useState(true)
  const [ocupado, setOcupado] = useState(false)

  async function carregar() {
    const [s, c, d, m] = await Promise.all([
      api('/aluno/semestres', credenciais),
      api('/aluno/cursos', credenciais),
      api('/aluno/disciplinas', credenciais),
      api('/aluno/matriculas', credenciais)
    ])

    setSemestres(s)
    setCursos(c)
    setDisciplinas(d)
    setMatriculas(m)

    setSemestreId(anterior => {
      if (s.some(item => item.id === anterior)) return anterior

      const hoje = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date())

      const aberto = s.find(item =>
        !item.encerrado &&
        hoje >= item.inicioMatriculas &&
        hoje <= item.fimMatriculas
      )

      return aberto?.id || s[0]?.id || ''
    })
  }

  useEffect(() => {

    let ativo = true

    async function carregar() {

      const [s, c, d, m] = await Promise.all([
        api('/aluno/semestres', credenciais),
        api('/aluno/cursos', credenciais),
        api('/aluno/disciplinas', credenciais),
        api('/aluno/matriculas', credenciais)
      ])

      if (!ativo) return

      setSemestres(s)
      setCursos(c)
      setDisciplinas(d)
      setMatriculas(m)
      setSemestreId(anterior => {
        if (s.some(item => item.id === anterior)) return anterior
        const hoje = new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'America/Sao_Paulo',
          year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(new Date())
        const aberto = s.find(item =>
          !item.encerrado && hoje >= item.inicioMatriculas && hoje <= item.fimMatriculas
        )
        return aberto?.id || s[0]?.id || ''
      })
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

  const semestre = semestres.find(
    s => s.id === semestreId
  )

  const hoje = new Intl.DateTimeFormat('sv-SE', {

    timeZone: 'America/Sao_Paulo',

    year: 'numeric',

    month: '2-digit',

    day: '2-digit'

  }).format(new Date())

  const periodoAberto = Boolean(

    semestre &&

    !semestre.encerrado &&

    hoje >= semestre.inicioMatriculas &&

    hoje <= semestre.fimMatriculas

  )

  const minhasMatriculas = matriculas.filter(

    m => m.semestreId === semestreId

  )

  const obrigatorias = minhasMatriculas.filter(

    m => m.tipo === 'OBRIGATORIA'

  ).length

  const optativas = minhasMatriculas.filter(

    m => m.tipo === 'OPTATIVA'

  ).length

  const disponiveis = disciplinas.filter(

    d => d.semestreId === semestreId

  )

  async function matricular(disciplinaId) {

    setErro('')
    setMensagem('')
    setOcupado(true)

    try {

      await api(

        '/aluno/matriculas',

        credenciais,

        'POST',

        {

          disciplinaId,

          tipo: tipos[disciplinaId] || 'OBRIGATORIA'

        }

      )

      setMensagem(
        'Matrícula realizada com sucesso.'
      )

      await carregar()

    } catch (e) {

      setErro(e.message)

    } finally {

      setOcupado(false)

    }

  }

  async function cancelar(id) {

    if (!window.confirm(

      'Deseja realmente cancelar esta matrícula?'

    )) return

    setErro('')
    setMensagem('')
    setOcupado(true)

    try {

      await api(

        `/aluno/matriculas/${id}`,

        credenciais,

        'DELETE'

      )

      setMensagem(
        'Matrícula cancelada com sucesso.'
      )

      await carregar()

    } catch (e) {

      setErro(e.message)

    } finally {

      setOcupado(false)

    }

  }

  async function finalizar() {

    if (!window.confirm(

      'Deseja finalizar sua inscrição neste semestre?'

    )) return

    setErro('')
    setMensagem('')
    setOcupado(true)

    try {

      await api(

        `/aluno/semestres/${semestreId}/finalizar`,

        credenciais,

        'POST'

      )

      setMensagem(

        'Inscrição finalizada. Notificação de cobrança registrada.'

      )

    } catch (e) {

      setErro(e.message)

    } finally {

      setOcupado(false)

    }

  }

  function indicador(titulo, quantidade, limite, icon, dourado) {

    return (

      <div className="card indicador">

        <div className="indicador-header">

          <div className="section-icon">

            <Icon name={icon} />

          </div>

          <span>{titulo}</span>

        </div>

        <div className="indicador-number">

          {quantidade}

          <span> / {limite}</span>

        </div>

        <div className="progress-track">

          <div

            className={`progress-fill ${
              dourado ? 'progress-fill--gold' : ''
            }`}

            style={{

              width: `${Math.min(100, quantidade / limite * 100)}%`

            }}

          />

        </div>

        <p>

          {Math.max(0, limite - quantidade)}
          {' '}matrícula(s) disponível(is)

        </p>

      </div>

    )

  }

  return (

    <>

      <PageHero

        secao="Vida acadêmica"

        titulo={

          aba === 'matriculas'
            ? 'Minhas matrículas'
            : 'Disciplinas disponíveis'

        }

        descricao={

          aba === 'matriculas'

            ? 'Acompanhe suas inscrições e organize seu semestre.'

            : 'Consulte o currículo e escolha suas disciplinas.'

        }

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

          <section className="card semester-card">

            <div className="semester-selection">

              <label>

                Semestre acadêmico

                <select

                  value={semestreId}

                  onChange={e => {

                    setSemestreId(e.target.value)

                    setErro('')
                    setMensagem('')

                  }}

                >

                  <option value="">
                    Selecione
                  </option>

                  {semestres.map(s => (

                    <option key={s.id} value={s.id}>

                      {s.nome}

                    </option>

                  ))}

                </select>

              </label>

            </div>

            {semestre && (

              <div className="semester-information">

                <div className="semester-dates">

                  <Icon name="calendar" size={22} />

                  <div>

                    <span>Período de matrículas</span>

                    <strong>

                      {formatarData(semestre.inicioMatriculas)}

                      {' a '}

                      {formatarData(semestre.fimMatriculas)}

                    </strong>

                  </div>

                </div>

                <span className={`status ${
                  periodoAberto
                    ? 'status--aberto'
                    : 'status--fechado'
                }`}>

                  {periodoAberto

                    ? 'Matrículas abertas'

                    : 'Matrículas fechadas'}

                </span>

              </div>

            )}

          </section>

          <div className="indicadores">

            {indicador(

              'Disciplinas obrigatórias',

              obrigatorias,

              4,

              'book',

              false

            )}

            {indicador(

              'Disciplinas optativas',

              optativas,

              2,

              'graduation',

              true

            )}

          </div>

          {aba === 'disciplinas' && (

            <section className="card card-table">

              <div className="card-header">

                <div className="card-heading">

                  <div className="section-icon">

                    <Icon name="book" />

                  </div>

                  <div>

                    <h2>Currículo acadêmico</h2>

                    <p>

                      {disponiveis.length} disciplina(s) no semestre

                    </p>

                  </div>

                </div>

              </div>

              {disponiveis.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">

                    <Icon name="book" size={34} />

                  </div>

                  <h3>Nenhuma disciplina disponível</h3>

                  <p>

                    Selecione um semestre com disciplinas cadastradas.

                  </p>

                </div>

              ) : (

                <div className="tabela-responsiva">

                  <table>

                    <thead>

                      <tr>

                        <th>Disciplina</th>

                        <th>Curso</th>

                        <th>Vagas</th>

                        <th>Status</th>

                        <th>Tipo de matrícula</th>

                        <th>Ações</th>

                      </tr>

                    </thead>

                    <tbody>

                      {disponiveis.map(d => {

                        const inscrito = minhasMatriculas.some(

                          m => m.disciplinaId === d.id

                        )

                        const tipo = tipos[d.id]
                          || 'OBRIGATORIA'

                        const limiteAtingido =

                          tipo === 'OBRIGATORIA'

                            ? obrigatorias >= 4

                            : optativas >= 2

                        const bloqueado =

                          !periodoAberto ||

                          inscrito ||

                          d.vagas <= 0 ||

                          d.status === 'CANCELADA' ||

                          ocupado

                        return (

                          <tr key={d.id}>

                            <td>

                              <strong>{d.nome}</strong>

                            </td>

                            <td>

                              {cursos.find(

                                c => c.id === d.cursoId

                              )?.nome || '—'}

                            </td>

                            <td>

                              <span className="vacancies">

                                {d.status === 'CANCELADA'
                                  ? '—'
                                  : `${d.vagas}/60`}

                              </span>

                            </td>

                            <td>

                              <span className={`status status--${d.status.toLowerCase()}`}>

                                {statusDisciplina[d.status]}

                              </span>

                            </td>

                            <td>

                              <select

                                value={tipo}

                                disabled={bloqueado}

                                onChange={e =>

                                  setTipos(anterior => ({

                                    ...anterior,

                                    [d.id]: e.target.value

                                  }))

                                }

                              >

                                <option value="OBRIGATORIA">

                                  Obrigatória

                                </option>

                                <option value="OPTATIVA">

                                  Optativa

                                </option>

                              </select>

                            </td>

                            <td>

                              <button

                                className="btn btn-primary btn-small"

                                disabled={
                                  bloqueado || limiteAtingido
                                }

                                onClick={() => matricular(d.id)}

                              >

                                <Icon

                                  name={inscrito ? 'check' : 'plus'}

                                  size={15}

                                />

                                {inscrito

                                  ? 'Matriculado'

                                  : d.vagas <= 0

                                    ? 'Sem vagas'

                                    : 'Matricular'}

                              </button>

                            </td>

                          </tr>

                        )

                      })}

                    </tbody>

                  </table>

                </div>

              )}

              <div className="acoes">

                <button

                  className="btn btn-outline"

                  onClick={() => onNavigate('matriculas')}

                >

                  Ver minhas matrículas

                  <Icon name="arrow" size={18} />

                </button>

              </div>

            </section>

          )}

          {aba === 'matriculas' && (

            <section className="card card-table">

              <div className="card-header">

                <div className="card-heading">

                  <div className="section-icon">

                    <Icon name="list" />

                  </div>

                  <div>

                    <h2>Inscrições no semestre</h2>

                    <p>

                      {minhasMatriculas.length} matrícula(s) realizada(s)

                    </p>

                  </div>

                </div>

              </div>

              {minhasMatriculas.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">

                    <Icon name="list" size={34} />

                  </div>

                  <h3>Nenhuma matrícula realizada</h3>

                  <p>

                    Consulte as disciplinas disponíveis para realizar sua inscrição.

                  </p>

                </div>

              ) : (

                <div className="tabela-responsiva">

                  <table>

                    <thead>

                      <tr>

                        <th>Disciplina</th>

                        <th>Tipo de matrícula</th>

                        <th>Ações</th>

                      </tr>

                    </thead>

                    <tbody>

                      {minhasMatriculas.map(m => (

                        <tr key={m.id}>

                          <td>

                            <strong>

                              {disciplinas.find(

                                d => d.id === m.disciplinaId

                              )?.nome || '—'}

                            </strong>

                          </td>

                          <td>

                            <span className={`status status--${m.tipo.toLowerCase()}`}>

                              {tiposMatricula[m.tipo]}

                            </span>

                          </td>

                          <td>

                            <button

                              className="btn btn-danger btn-small"

                              disabled={!periodoAberto || ocupado}

                              onClick={() => cancelar(m.id)}

                            >

                              <Icon name="close" size={15} />

                              Cancelar

                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

              <div className="acoes">

                <button

                  className="btn btn-outline"

                  onClick={() => onNavigate('disciplinas')}

                >

                  Consultar disciplinas

                </button>

                <button

                  className="btn btn-primary"

                  disabled={

                    !periodoAberto ||

                    minhasMatriculas.length === 0 ||

                    ocupado

                  }

                  onClick={finalizar}

                >

                  <Icon name="check" />

                  Finalizar inscrição

                </button>

              </div>

            </section>

          )}

        </>

      )}

    </>

  )

}
