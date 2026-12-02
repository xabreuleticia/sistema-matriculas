package br.com.matriculas.controller;

import java.util.List;

import br.com.matriculas.model.*;
import br.com.matriculas.repository.*;
import br.com.matriculas.service.MatriculaService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/secretaria")
public class SecretariaController {

    private final UsuarioRepository usuarios;
    private final CursoRepository cursos;
    private final DisciplinaRepository disciplinas;
    private final SemestreRepository semestres;
    private final CobrancaRepository cobrancas;
    private final PasswordEncoder encoder;
    private final MatriculaService matriculaService;

    public SecretariaController(
            UsuarioRepository usuarios,
            CursoRepository cursos,
            DisciplinaRepository disciplinas,
            SemestreRepository semestres,
            CobrancaRepository cobrancas,
            PasswordEncoder encoder,
            MatriculaService matriculaService) {

        this.usuarios = usuarios;
        this.cursos = cursos;
        this.disciplinas = disciplinas;
        this.semestres = semestres;
        this.cobrancas = cobrancas;
        this.encoder = encoder;
        this.matriculaService = matriculaService;
    }

    public record UsuarioResposta(
        String id,
        String nome,
        String login,
        Perfil perfil
    ) {}

    private UsuarioResposta resposta(Usuario usuario) {

        return new UsuarioResposta(
            usuario.id(),
            usuario.nome(),
            usuario.login(),
            usuario.perfil()
        );
    }

    private void validar(boolean condicao, String mensagem) {

        if (!condicao) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                mensagem
            );
        }
    }

    private boolean preenchido(String texto) {

        return texto != null && !texto.isBlank();
    }

    @GetMapping("/usuarios")
    public List<UsuarioResposta> listarUsuarios() {

        return usuarios.findAll()
            .stream()
            .map(this::resposta)
            .toList();
    }

    @PostMapping("/usuarios")
    public UsuarioResposta cadastrarUsuario(
            @RequestBody Usuario usuario) {

        validar(preenchido(usuario.nome()),
            "Informe o nome");

        validar(preenchido(usuario.login()),
            "Informe o login");

        validar(preenchido(usuario.senha()),
            "Informe a senha");

        validar(usuario.perfil() != null,
            "Informe o perfil");

        validar(!usuarios.existsByLogin(usuario.login()),
            "Login já cadastrado");

        Usuario novo = new Usuario(
            null,
            usuario.nome(),
            usuario.login(),
            encoder.encode(usuario.senha()),
            usuario.perfil()
        );

        return resposta(usuarios.save(novo));
    }

    @PutMapping("/usuarios/{id}")
    public UsuarioResposta atualizarUsuario(
            @PathVariable String id,
            @RequestBody Usuario dados) {

        Usuario atual = usuarios.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Usuário não encontrado"
            ));

        validar(preenchido(dados.nome()),
            "Informe o nome");

        return resposta(usuarios.save(new Usuario(
            atual.id(),
            dados.nome(),
            atual.login(),
            preenchido(dados.senha())
                ? encoder.encode(dados.senha())
                : atual.senha(),
            atual.perfil()
        )));
    }

    @GetMapping("/cursos")
    public List<Curso> listarCursos() {

        return cursos.findAll();
    }

    @PostMapping("/cursos")
    public Curso cadastrarCurso(@RequestBody Curso curso) {

        validar(preenchido(curso.nome()),
            "Informe o nome do curso");

        validar(curso.creditos() > 0,
            "Os créditos devem ser maiores que zero");

        return cursos.save(new Curso(
            null,
            curso.nome(),
            curso.creditos()
        ));
    }

    @GetMapping("/semestres")
    public List<Semestre> listarSemestres() {

        return semestres.findAll();
    }

    @PostMapping("/semestres")
    public Semestre cadastrarSemestre(
            @RequestBody Semestre semestre) {

        validar(preenchido(semestre.nome()),
            "Informe o nome do semestre");

        validar(semestre.inicioMatriculas() != null
            && semestre.fimMatriculas() != null,
            "Informe as datas");

        validar(!semestre.fimMatriculas()
            .isBefore(semestre.inicioMatriculas()),
            "Período inválido");

        return semestres.save(new Semestre(
            null,
            semestre.nome(),
            semestre.inicioMatriculas(),
            semestre.fimMatriculas(),
            false
        ));
    }

    @PutMapping("/semestres/{id}/encerrar")
    public Semestre encerrarSemestre(
            @PathVariable String id) {

        return matriculaService.encerrarSemestre(id);
    }

    @GetMapping("/disciplinas")
    public List<Disciplina> listarDisciplinas() {

        return disciplinas.findAll();
    }

    private void validarDisciplina(Disciplina disciplina) {

        validar(preenchido(disciplina.nome()),
            "Informe o nome da disciplina");

        validar(disciplina.cursoId() != null
            && cursos.existsById(disciplina.cursoId()),
            "Curso inválido");

        validar(disciplina.semestreId() != null,
            "Informe o semestre");

        Semestre semestre = matriculaService
            .buscarSemestre(disciplina.semestreId());

        validar(!semestre.encerrado(),
            "Semestre encerrado");

        validar(disciplina.professorId() != null,
            "Informe o professor");

        Usuario professor = usuarios
            .findById(disciplina.professorId())
            .orElse(null);

        validar(professor != null
            && professor.perfil() == Perfil.PROFESSOR,
            "Professor inválido");
    }

    @PostMapping("/disciplinas")
    public Disciplina cadastrarDisciplina(
            @RequestBody Disciplina disciplina) {

        validarDisciplina(disciplina);

        return disciplinas.save(new Disciplina(
            null,
            disciplina.nome(),
            disciplina.cursoId(),
            disciplina.semestreId(),
            disciplina.professorId(),
            StatusDisciplina.PENDENTE
        ));
    }

    @PutMapping("/disciplinas/{id}")
    public Disciplina atualizarDisciplina(
            @PathVariable String id,
            @RequestBody Disciplina dados) {

        Disciplina atual = disciplinas.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disciplina não encontrada"
            ));

        Disciplina nova = new Disciplina(
            atual.id(),
            dados.nome(),
            atual.cursoId(),
            atual.semestreId(),
            dados.professorId(),
            atual.status()
        );

        validarDisciplina(nova);

        return disciplinas.save(nova);
    }

    @GetMapping("/cobrancas")
    public List<Cobranca> listarCobrancas() {

        return cobrancas.findAll();
    }
}