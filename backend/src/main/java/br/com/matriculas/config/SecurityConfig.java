package br.com.matriculas.config;

import br.com.matriculas.repository.UsuarioRepository;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(
            UsuarioRepository repository) {

        return login -> repository.findByLogin(login)
            .map(usuario -> User
                .withUsername(usuario.login())
                .password(usuario.senha())
                .roles(usuario.perfil().name())
                .build()
            )
            .orElseThrow(() ->
                new UsernameNotFoundException(
                    "Usuário não encontrado"
                )
            );
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers("/api/secretaria/**")
                .hasRole("SECRETARIA")

                .requestMatchers("/api/aluno/**")
                .hasRole("ALUNO")

                .requestMatchers("/api/professor/**")
                .hasRole("PROFESSOR")

                .requestMatchers("/api/auth/**")
                .authenticated()

                .anyRequest()
                .denyAll()
            )

            .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}