package br.com.matriculas.repository;

import java.util.List;

import br.com.matriculas.model.Matricula;
import br.com.matriculas.model.TipoMatricula;

import org.springframework.data.mongodb.repository.MongoRepository;

public interface MatriculaRepository
        extends MongoRepository<Matricula, String> {

    List<Matricula> findByAlunoId(String alunoId);

    List<Matricula> findByDisciplinaId(String disciplinaId);

    List<Matricula> findByAlunoIdAndSemestreId(
        String alunoId,
        String semestreId
    );

    boolean existsByAlunoIdAndDisciplinaId(
        String alunoId,
        String disciplinaId
    );

    long countByDisciplinaId(String disciplinaId);

    long countByAlunoIdAndSemestreIdAndTipo(
        String alunoId,
        String semestreId,
        TipoMatricula tipo
    );
}