package br.com.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "cursos")
public record Curso(
    @Id String id,
    String nome,
    int creditos
) {}