package br.com.matriculas.repository;

import br.com.matriculas.model.Semestre;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SemestreRepository
        extends MongoRepository<Semestre, String> {
}