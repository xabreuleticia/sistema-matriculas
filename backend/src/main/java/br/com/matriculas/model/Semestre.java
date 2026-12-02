package br.com.matriculas.model;

import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "semestres")
public record Semestre(
    @Id String id,
    String nome,
    LocalDate inicioMatriculas,
    LocalDate fimMatriculas,
    boolean encerrado
) {

    public boolean matriculasAbertas() {
        LocalDate hoje = LocalDate.now(
            ZoneId.of("America/Sao_Paulo")
        );

        return !encerrado
            && !hoje.isBefore(inicioMatriculas)
            && !hoje.isAfter(fimMatriculas);
    }
}