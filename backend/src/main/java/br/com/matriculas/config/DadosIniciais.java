package br.com.matriculas.config;

import br.com.matriculas.model.Perfil;
import br.com.matriculas.model.Usuario;
import br.com.matriculas.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DadosIniciais {

    @Bean
    CommandLineRunner inicializar(
            UsuarioRepository repository,
            PasswordEncoder encoder,
            @Value("${app.admin.password}") String senha) {

        return args -> {

            if (!repository.existsByLogin("secretaria")) {

                repository.save(new Usuario(
                    null,
                    "Secretaria Acadêmica",
                    "secretaria",
                    encoder.encode(senha),
                    Perfil.SECRETARIA
                ));
            }
        };
    }
}