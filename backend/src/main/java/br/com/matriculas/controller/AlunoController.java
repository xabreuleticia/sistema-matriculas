package br.com.matriculas.controller;

import java.security.Principal;
import java.util.List;

import br.com.matriculas.model.*;
import br.com.matriculas.repository.*;
import br.com.matriculas.service.MatriculaService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/aluno")
public class AlunoController {

    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final MatriculaRepository matriculas;
    private final SemestreRepository semestres;
    private final CursoRepository cursos;
    private final MatriculaService service;

    public AlunoController(
            UsuarioRepository usuarios,
            DisciplinaRepository disciplinas,
            MatriculaRepository matriculas,
            SemestreRepository semestres,
            CursoRepository cursos,
            MatriculaService service) {

        this.usuarios = usuarios;
        this.disciplinas = disciplinas;
        this.matriculas = matriculas;
        this.semestres = semestres;
        this.cursos = cursos;
        this.service = service;
    }

    public record PedidoMatricula(
        String disciplinaId,
        TipoMatricula tipo
    ) {}

    public record DisciplinaDisponivel(
        String id,
        String nome,
        String cursoId,
        String semestreId,
        StatusDisciplina status,
        long inscritos,
        long vagas
    ) {}

    private String alunoId(Principal principal) {

        return usuarios.findByLogin(principal.getName())
            .orElseThrow()
            .id();
    }

    @GetMapping("/semestres")
    public List<Semestre> listarSemestres() {

        return semestres.findAll();
    }

    @GetMapping("/cursos")
    public List<Curso> listarCursos() {

        return cursos.findAll();
    }

    @GetMapping("/disciplinas")
    public List<DisciplinaDisponivel> listarDisciplinas() {

        return disciplinas.findAll()
            .stream()
            .map(disciplina -> {

                long total = matriculas
                    .countByDisciplinaId(disciplina.id());

                return new DisciplinaDisponivel(
                    disciplina.id(),
                    disciplina.nome(),
                    disciplina.cursoId(),
                    disciplina.semestreId(),
                    disciplina.status(),
                    total,
                    60 - total
                );
            })
            .toList();
    }

    @GetMapping("/matriculas")
    public List<Matricula> listarMatriculas(
            Principal principal) {

        return matriculas.findByAlunoId(
            alunoId(principal)
        );
    }

    @PostMapping("/matriculas")
    public Matricula matricular(
            Principal principal,
            @RequestBody PedidoMatricula pedido) {

        return service.matricular(
            alunoId(principal),
            pedido.disciplinaId(),
            pedido.tipo()
        );
    }

    @DeleteMapping("/matriculas/{id}")
    public void cancelar(
            Principal principal,
            @PathVariable String id) {

        service.cancelar(alunoId(principal), id);
    }

    @PostMapping("/semestres/{id}/finalizar")
    public Cobranca finalizarInscricao(
            Principal principal,
            @PathVariable String id) {

        return service.finalizarInscricao(
            alunoId(principal),
            id
        );
    }
}