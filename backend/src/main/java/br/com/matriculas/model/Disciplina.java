package br.com.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "disciplinas")
public record Disciplina(
    @Id String id,
    String nome,
    String cursoId,
    String semestreId,
    String professorId,
    StatusDisciplina status
) {}