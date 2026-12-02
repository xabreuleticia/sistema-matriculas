package br.com.matriculas.controller;

import java.security.Principal;
import java.util.List;

import br.com.matriculas.model.*;
import br.com.matriculas.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/professor")
public class ProfessorController {

    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final MatriculaRepository matriculas;

    public ProfessorController(
            UsuarioRepository usuarios,
            DisciplinaRepository disciplinas,
            MatriculaRepository matriculas) {

        this.usuarios = usuarios;
        this.disciplinas = disciplinas;
        this.matriculas = matriculas;
    }

    public record AlunoInscrito(
        String id,
        String nome,
        String login,
        TipoMatricula tipo
    ) {}

    private String professorId(Principal principal) {

        return usuarios.findByLogin(principal.getName())
            .orElseThrow()
            .id();
    }

    @GetMapping("/disciplinas")
    public List<Disciplina> listarDisciplinas(
            Principal principal) {

        return disciplinas.findByProfessorId(
            professorId(principal)
        );
    }

    @GetMapping("/disciplinas/{id}/alunos")
    public List<AlunoInscrito> listarAlunos(
            Principal principal,
            @PathVariable String id) {

        Disciplina disciplina = disciplinas.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disciplina não encontrada"
            ));

        if (!disciplina.professorId()
                .equals(professorId(principal))) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Esta disciplina pertence a outro professor"
            );
        }

        return matriculas.findByDisciplinaId(id)
            .stream()
            .map(matricula -> {

                Usuario aluno = usuarios
                    .findById(matricula.alunoId())
                    .orElseThrow();

                return new AlunoInscrito(
                    aluno.id(),
                    aluno.nome(),
                    aluno.login(),
                    matricula.tipo()
                );
            })
            .toList();
    }
}