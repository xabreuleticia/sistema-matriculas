package br.com.matriculas.service;

import java.time.LocalDate;
import java.time.ZoneId;

import br.com.matriculas.model.*;
import br.com.matriculas.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MatriculaService {

    private final MatriculaRepository matriculas;
    private final DisciplinaRepository disciplinas;
    private final SemestreRepository semestres;
    private final CobrancaService cobrancaService;

    public MatriculaService(
            MatriculaRepository matriculas,
            DisciplinaRepository disciplinas,
            SemestreRepository semestres,
            CobrancaService cobrancaService) {

        this.matriculas = matriculas;
        this.disciplinas = disciplinas;
        this.semestres = semestres;
        this.cobrancaService = cobrancaService;
    }

    public Semestre buscarSemestre(String semestreId) {

        return semestres.findById(semestreId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Semestre não encontrado"
            ));
    }

    private void verificarPeriodo(String semestreId) {

        if (!buscarSemestre(semestreId).matriculasAbertas()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O período de matrículas está fechado"
            );
        }
    }

    public synchronized Matricula matricular(
            String alunoId,
            String disciplinaId,
            TipoMatricula tipo) {

        Disciplina disciplina = disciplinas
            .findById(disciplinaId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disciplina não encontrada"
            ));

        verificarPeriodo(disciplina.semestreId());

        if (tipo == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o tipo de matrícula"
            );
        }

        if (disciplina.status() == StatusDisciplina.CANCELADA) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Esta disciplina foi cancelada"
            );
        }

        if (matriculas.existsByAlunoIdAndDisciplinaId(
                alunoId, disciplinaId)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Você já está matriculado nesta disciplina"
            );
        }

        long quantidade = matriculas
            .countByAlunoIdAndSemestreIdAndTipo(
                alunoId,
                disciplina.semestreId(),
                tipo
            );

        int limite = tipo == TipoMatricula.OBRIGATORIA
            ? 4
            : 2;

        if (quantidade >= limite) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Limite de matrículas " + tipo + " atingido"
            );
        }

        long total = matriculas
            .countByDisciplinaId(disciplinaId);

        if (total >= 60) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Disciplina sem vagas disponíveis"
            );
        }

        Matricula resultado = matriculas.save(
            new Matricula(
                null,
                alunoId,
                disciplinaId,
                disciplina.semestreId(),
                tipo
            )
        );

        cobrancaService.atualizarSeExistir(
            alunoId,
            disciplina.semestreId()
        );

        return resultado;
    }

    public synchronized void cancelar(
            String alunoId,
            String matriculaId) {

        Matricula matricula = matriculas
            .findById(matriculaId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Matrícula não encontrada"
            ));

        if (!matricula.alunoId().equals(alunoId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Você não pode cancelar esta matrícula"
            );
        }

        verificarPeriodo(matricula.semestreId());

        matriculas.deleteById(matriculaId);

        cobrancaService.atualizarSeExistir(
            alunoId,
            matricula.semestreId()
        );
    }

    public synchronized Cobranca finalizarInscricao(
            String alunoId,
            String semestreId) {

        verificarPeriodo(semestreId);

        if (matriculas.findByAlunoIdAndSemestreId(
                alunoId, semestreId).isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Realize pelo menos uma matrícula"
            );
        }

        return cobrancaService.notificar(
            alunoId,
            semestreId
        );
    }

    public synchronized Semestre encerrarSemestre(
            String semestreId) {

        Semestre semestre = buscarSemestre(semestreId);

        if (semestre.encerrado()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Semestre já encerrado"
            );
        }

        LocalDate hoje = LocalDate.now(
            ZoneId.of("America/Sao_Paulo")
        );

        if (!hoje.isAfter(semestre.fimMatriculas())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O período de matrículas ainda não terminou"
            );
        }

        var alunosInscritos = new java.util.HashSet<String>();

        for (Disciplina disciplina :
                disciplinas.findBySemestreId(semestreId)) {

            var inscritos = matriculas
                .findByDisciplinaId(disciplina.id());

            for (Matricula matricula : inscritos) {
                alunosInscritos.add(matricula.alunoId());
            }

            StatusDisciplina status;

            if (inscritos.size() >= 3) {

                status = StatusDisciplina.ATIVA;

            } else {

                status = StatusDisciplina.CANCELADA;

                matriculas.deleteAll(inscritos);
            }

            disciplinas.save(new Disciplina(
                disciplina.id(),
                disciplina.nome(),
                disciplina.cursoId(),
                disciplina.semestreId(),
                disciplina.professorId(),
                status
            ));
        }

        for (String alunoId : alunosInscritos) {

            cobrancaService.notificar(
                alunoId,
                semestreId
            );
        }

        return semestres.save(new Semestre(
            semestre.id(),
            semestre.nome(),
            semestre.inicioMatriculas(),
            semestre.fimMatriculas(),
            true
        ));
    }
}