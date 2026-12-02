package br.com.matriculas.controller;

import java.security.Principal;
import java.util.Map;

import br.com.matriculas.model.Usuario;
import br.com.matriculas.repository.UsuarioRepository;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioRepository usuarios;

    public AuthController(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    @GetMapping("/login")
    public Map<String, Object> login(Principal principal) {

        Usuario usuario = usuarios
            .findByLogin(principal.getName())
            .orElseThrow();

        return Map.of(
            "id", usuario.id(),
            "nome", usuario.nome(),
            "login", usuario.login(),
            "perfil", usuario.perfil()
        );
    }
}