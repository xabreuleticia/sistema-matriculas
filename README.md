# Sistema de Matrículas

Protótipo web para organizar cursos, disciplinas e matrículas semestrais de uma universidade. O projeto foi desenvolvido para o Laboratório 03 da disciplina Desenvolvimento e Integração de Aplicações Web (DIAW).

## Status do projeto

Protótipo acadêmico funcional. A execução local foi verificada no frontend; o backend depende de uma URI do MongoDB Atlas e de uma senha inicial da secretaria.

## Índice

- [Links úteis](#links-úteis)
- [Sobre o projeto](#sobre-o-projeto)
- [Requisitos e histórias de usuário](#requisitos-e-histórias-de-usuário)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura e modelos UML](#arquitetura-e-modelos-uml)
- [Instalação e execução](#instalação-e-execução)
- [Estrutura de pastas](#estrutura-de-pastas)
- [API principal](#api-principal)
- [Verificação dos requisitos](#verificação-dos-requisitos)
- [Testes](#testes)
- [Autores](#autores)

## Links úteis

- [Repositório do projeto](https://github.com/xabreuleticia/sistema-matriculas)
- [Enunciado do Laboratório 03](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web)
- [Template de README indicado no enunciado](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md)

## Sobre o projeto

A aplicação permite que a secretaria prepare a oferta acadêmica de cada semestre, que estudantes solicitem e cancelem matrículas dentro do período definido, e que professores consultem os estudantes inscritos em suas disciplinas. Ao registrar ou alterar uma matrícula, o backend mantém um registro de notificação para o sistema de cobranças do protótipo.

## Requisitos e histórias de usuário

1. **Secretaria — preparar semestre:** como integrante da secretaria, quero cadastrar semestres e definir o período de matrícula para organizar a oferta acadêmica.
2. **Secretaria — manter currículo:** como integrante da secretaria, quero cadastrar cursos, disciplinas e professores responsáveis para montar o currículo de cada semestre.
3. **Secretaria — gerenciar acessos:** como integrante da secretaria, quero criar usuários de aluno e professor e atualizar seus dados para que cada pessoa acesse o sistema com seu perfil.
4. **Aluno — matricular-se:** como aluno, quero consultar a oferta e selecionar até quatro disciplinas obrigatórias e duas optativas durante o período aberto.
5. **Aluno — cancelar matrícula:** como aluno, quero cancelar minhas matrículas enquanto o período estiver aberto.
6. **Professor — consultar turma:** como professor, quero ver as disciplinas sob minha responsabilidade e os alunos matriculados em cada uma.
7. **Sistema — encerrar oferta:** como sistema, quero ativar disciplinas com pelo menos três inscritos e cancelar as demais ao encerrar o período.
8. **Sistema — notificar cobrança:** como sistema, quero registrar a notificação de cobrança vinculada às disciplinas do aluno no semestre.

## Funcionalidades

- Autenticação com usuário e senha, senha armazenada com BCrypt e autorização por perfil.
- Gestão de usuários, cursos, períodos de matrícula e disciplinas pela secretaria.
- Limites de quatro matrículas obrigatórias, duas optativas e 60 alunos por disciplina.
- Bloqueio de matrícula fora do período, em disciplinas canceladas ou já selecionadas pelo aluno.
- Cancelamento pelo próprio aluno antes do encerramento do período.
- Encerramento do semestre: disciplinas com três ou mais alunos ficam ativas; as demais são canceladas e suas matrículas removidas.
- Consulta das disciplinas e alunos inscritos pelo professor responsável.
- Registro atualizado de cobrança por aluno e semestre após cada matrícula ou cancelamento.

## Tecnologias

- Java 25 e Spring Boot 4.0.x
- Apache Maven
- React 19 e Vite 8
- MongoDB Atlas com Spring Data MongoDB
- Spring Security e BCrypt
- PlantUML para os modelos UML

## Arquitetura e modelos UML

O sistema usa um frontend React servido pelo Vite e uma API REST Spring Boot. A API organiza as responsabilidades em controllers, serviços, repositórios MongoDB e documentos de domínio. O Vite encaminha `/api` para o backend durante o desenvolvimento.

Os diagramas atualizados estão em `docs/`:

- `docs/casos-de-uso.puml` — atores e casos de uso do aluno, professor e secretaria.
- `docs/classes.puml` — documentos, atributos, operações e relações principais do domínio.
- `docs/arquitetura.puml` — frontend, API, camadas e persistência.

## Instalação e execução

### Pré-requisitos

- JDK 25
- Maven 3.9 ou posterior
- Node.js compatível com Vite 8 (Node.js 20.19+ ou 22.12+)
- Cluster MongoDB Atlas acessível pela máquina, com usuário e senha próprios

### Configurar o backend

Defina as variáveis no terminal antes de iniciar. `MONGODB_URI` deve conter a conexão do Atlas e `ADMIN_PASSWORD` será usada para criar a conta inicial da secretaria (`secretaria`). Não coloque credenciais reais no repositório.

No Windows, a forma mais simples é executar `.\scripts\iniciar-backend.ps1` na pasta raiz. O script solicita a URI do Atlas e a senha inicial da secretaria de forma oculta, configura as variáveis apenas durante a execução e inicia o Maven. No Atlas, a URI fica em **Database > Connect > Drivers**. Se o Atlas solicitar, adicione o IP atual em **Network Access** e confira se o usuário do banco está criado em **Database Access**.

PowerShell:

```powershell
$env:MONGODB_URI = "mongodb+srv://<usuario>:<senha>@<cluster>/<banco>?retryWrites=true&w=majority"
$env:ADMIN_PASSWORD = "<senha-forte-da-secretaria>"
cd backend
mvn spring-boot:run
```

O backend inicia em `http://localhost:8080`. A primeira execução cria a usuária `secretaria`; cadastre os usuários de aluno e professor pela área da secretaria.

### Carga de dados de demonstração

Com o backend conectado ao MongoDB Atlas e em execução, abra outro PowerShell na pasta raiz do projeto e rode:

```powershell
.\scripts\popular-banco.ps1
```

Confirme a operação digitando `CRIAR`. O script solicita a senha da conta `secretaria` sem exibi-la no terminal. As contas fictícias de professor e aluno usam a senha comum `Demo2026!`; use-a somente neste protótipo. A carga prepara 5 cursos, 10 professores, 100 alunos, 30 disciplinas e 6 matrículas por aluno (600 no total). Os logins seguem os padrões `professor01` a `professor10` e `aluno001` a `aluno100`. Reexecutar o script não duplica cursos, usuários, disciplinas ou matrículas de demonstração; as senhas das contas fictícias são atualizadas para `Demo2026!`.

O script usa o semestre `2027/1`. Se esse semestre já existir e estiver encerrado ou fora do período de matrículas, a carga para antes de criar matrículas. Não encerre o semestre antes da demonstração.

### Configurar o frontend

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. O Vite encaminha as requisições da API para `http://localhost:8080`.

### Build do frontend

```powershell
cd frontend
npm run build
npm run lint
```

## Estrutura de pastas

```text
backend/   API Spring Boot, domínio, serviços, repositórios e testes
docs/      diagramas PlantUML de casos de uso, classes e arquitetura
frontend/  aplicação React + Vite
scripts/   scripts auxiliares do projeto
```

## API principal

As rotas exigem autenticação HTTP Basic; as rotas administrativas, do aluno e do professor também validam o perfil.

| Perfil | Rotas |
| --- | --- |
| Todos | `GET /api/auth/login` |
| Aluno | `GET /api/aluno/semestres`, `/cursos`, `/disciplinas`, `/matriculas`; `POST /api/aluno/matriculas`; `DELETE /api/aluno/matriculas/{id}`; `POST /api/aluno/semestres/{id}/finalizar` |
| Professor | `GET /api/professor/disciplinas`; `GET /api/professor/disciplinas/{id}/alunos` |
| Secretaria | Listagem, cadastro e edição de usuários, cursos e disciplinas em `/api/secretaria`; listagem e cadastro de semestres; `PUT /api/secretaria/semestres/{id}/encerrar`; `GET /api/secretaria/cobrancas` |

## Verificação dos requisitos

| Requisito do enunciado | Situação no projeto |
| --- | --- |
| Java 25, Spring Boot 4.0.x e Maven | Configurados em `backend/pom.xml` |
| React + Vite | Configurados em `frontend/package.json` e `frontend/vite.config.js` |
| MongoDB Atlas | Spring Data MongoDB; conexão configurada por `MONGODB_URI` |
| Login obrigatório para aluno, professor e secretaria | Spring Security, HTTP Basic, BCrypt e restrição por perfil |
| Secretaria mantém currículo, disciplinas, professores e alunos | Rotas e telas de gestão implementadas |
| Até 4 obrigatórias e 2 optativas | Validado pelo serviço de matrículas |
| Período para matrícula e cancelamento | Datas validadas pelo backend |
| Mínimo de 3 inscritos e máximo de 60 | Regras aplicadas ao matricular e encerrar semestre |
| Notificação do sistema de cobranças | Registro persistido na coleção `cobrancas`; integração externa real não está conectada neste protótipo |
| Professor consulta seus alunos | Rotas limitadas às disciplinas atribuídas ao professor autenticado |
| Casos de uso, histórias de usuário e diagramas corrigidos | Histórias neste README e três modelos em `docs/` |
| Apresentação e URL do repositório no Canvas | Ação de entrega do grupo; não é requisito executável no código |

## Testes

O backend possui um teste de inicialização Spring (`MatriculasApplicationTests`). Para executá-lo, configure as variáveis `MONGODB_URI` e `ADMIN_PASSWORD`, pois o contexto da aplicação conecta ao MongoDB Atlas. Com o backend configurado, execute `mvn test` no diretório `backend`.

Para o frontend, execute `npm run lint` e `npm run build` dentro de `frontend`.

## Autores

Letícia Abreu — Engenharia de Software, PUC Minas.
