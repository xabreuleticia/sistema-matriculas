package br.com.matriculas.service;

import java.time.Instant;
import java.util.List;

import br.com.matriculas.model.Cobranca;
import br.com.matriculas.model.Matricula;
import br.com.matriculas.repository.CobrancaRepository;
import br.com.matriculas.repository.MatriculaRepository;

import org.springframework.stereotype.Service;

@Service
public class CobrancaService {

    private final CobrancaRepository cobrancas;
    private final MatriculaRepository matriculas;

    public CobrancaService(
            CobrancaRepository cobrancas,
            MatriculaRepository matriculas) {

        this.cobrancas = cobrancas;
        this.matriculas = matriculas;
    }

    public Cobranca notificar(
            String alunoId,
            String semestreId) {

        List<String> disciplinas = matriculas
            .findByAlunoIdAndSemestreId(alunoId, semestreId)
            .stream()
            .map(Matricula::disciplinaId)
            .toList();

        String id = cobrancas
            .findByAlunoIdAndSemestreId(alunoId, semestreId)
            .map(Cobranca::id)
            .orElse(null);

        Cobranca cobranca = new Cobranca(
            id,
            alunoId,
            semestreId,
            disciplinas,
            Instant.now(),
            disciplinas.isEmpty()
                ? "CANCELADA"
                : "NOTIFICADA"
        );

        Cobranca resultado = cobrancas.save(cobranca);

        System.out.println(
            "Notificação de cobrança: " + resultado
        );

        return resultado;
    }

    public void atualizarSeExistir(
            String alunoId,
            String semestreId) {

        if (cobrancas.findByAlunoIdAndSemestreId(
                alunoId, semestreId).isPresent()) {

            notificar(alunoId, semestreId);
        }
    }
}