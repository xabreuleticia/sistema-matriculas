package br.com.matriculas.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "usuarios")
public record Usuario(
    @Id String id,
    String nome,
    String login,
    String senha,
    Perfil perfil
) {}