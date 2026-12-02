package br.com.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "matriculas")
public record Matricula(
    @Id String id,
    String alunoId,
    String disciplinaId,
    String semestreId,
    TipoMatricula tipo
) {}