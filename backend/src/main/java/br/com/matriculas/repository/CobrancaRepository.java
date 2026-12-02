package br.com.matriculas.repository;

import java.util.List;
import java.util.Optional;

import br.com.matriculas.model.Cobranca;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CobrancaRepository
        extends MongoRepository<Cobranca, String> {

    Optional<Cobranca> findByAlunoIdAndSemestreId(
        String alunoId,
        String semestreId
    );

    List<Cobranca> findBySemestreId(String semestreId);
}