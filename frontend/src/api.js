export async function api(
  caminho,
  credenciais,
  metodo = 'GET',
  dados = undefined
) {

  const resposta = await fetch(`/api${caminho}`, {

    method: metodo,

    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credenciais}`
    },

    body: dados !== undefined
      ? JSON.stringify(dados)
      : undefined

  })

  if (!resposta.ok) {

    let mensagem = 'Não foi possível realizar a operação.'

    if (resposta.status === 401) {

      mensagem = 'Usuário ou senha inválidos.'

    } else if (resposta.status === 403) {

      mensagem = 'Você não possui permissão para esta operação.'

    } else {

      try {

        const erro = await resposta.json()

        mensagem = erro.message || erro.detail || mensagem

      } catch {

        // Mantém a mensagem padrão.

      }

    }

    throw new Error(mensagem)

  }

  const texto = await resposta.text()

  return texto ? JSON.parse(texto) : null

}