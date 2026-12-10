package sn.unipod.filrouge.service;

import org.springframework.stereotype.Service;
import sn.unipod.filrouge.repository.UserRepository;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.Locale;

@Service
public class CredentialGeneratorService {

    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    private final SecureRandom random = new SecureRandom();
    private final UserRepository userRepository;

    public CredentialGeneratorService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String generateUniqueEmail(String firstName, String lastName) {
        String fn = slugify(firstName);
        String ln = slugify(lastName);
        String base = (fn.isEmpty() ? "membre" : fn) + "." + (ln.isEmpty() ? "unipod" : ln);
        String candidate = base + "@unipod.local";
        int suffix = 2;
        while (userRepository.existsByEmailIgnoreCase(candidate)) {
            candidate = base + suffix + "@unipod.local";
            suffix++;
        }
        return candidate;
    }

    public String generateInitialPassword() {
        StringBuilder sb = new StringBuilder("UniPod-");
        for (int i = 0; i < 6; i++) {
            sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
        }
        return sb.toString();
    }

    private String slugify(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "");
        return normalized;
    }
}
