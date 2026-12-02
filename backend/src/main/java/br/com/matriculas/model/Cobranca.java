package br.com.matriculas.model;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "cobrancas")
public record Cobranca(
    @Id String id,
    String alunoId,
    String semestreId,
    List<String> disciplinasIds,
    Instant dataNotificacao,
    String status
) {}