package br.com.matriculas.repository;

import br.com.matriculas.model.Curso;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CursoRepository
        extends MongoRepository<Curso, String> {
}