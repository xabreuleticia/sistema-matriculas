package br.com.matriculas.repository;

import java.util.List;

import br.com.matriculas.model.Disciplina;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface DisciplinaRepository
        extends MongoRepository<Disciplina, String> {

    List<Disciplina> findByProfessorId(String professorId);

    List<Disciplina> findBySemestreId(String semestreId);
}