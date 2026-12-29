package sn.unipod.filrouge;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProjectManagementIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAsAdmin() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "email", "admin@unipod.sn",
                "password", "AdminUniPod2026!"
        ));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void adminCanCreateUpdateArchiveProjectAndManageExercises() throws Exception {
        String token = loginAsAdmin();

        Map<String, Object> createPayload = Map.ofEntries(
                Map.entry("code", "P3"),
                Map.entry("title", "Smart SOLAR Dryer"),
                Map.entry("description", "Séchoir solaire intelligent avec régulation thermique et capteur DHT22."),
                Map.entry("displayOrder", 3),
                Map.entry("category", "GREENTECH · ÉNERGIE"),
                Map.entry("badge", "Séchoir solaire"),
                Map.entry("photoUrl", "/photos/hero-1.jpg"),
                Map.entry("tags", List.of("ESP32", "Panneau Solaire", "DHT22", "Ventilation 12V")),
                Map.entry("architecture", List.of(
                        Map.of("num", "01", "title", "Capteurs", "detail", "Température et humidité en continu.")
                )),
                Map.entry("highlights", List.of(
                        Map.of("label", "Caisson", "value", "600 × 400 × 300 mm")
                )),
                Map.entry("controls", List.of("Étanchéité thermique vérifiée"))
        );

        // 1. Créer le projet P3
        mockMvc.perform(post("/api/projects")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code", is("P3")))
                .andExpect(jsonPath("$.title", is("Smart SOLAR Dryer")))
                .andExpect(jsonPath("$.tags", hasItem("Panneau Solaire")));

        // 2. Ajouter un exercice à P3
        Map<String, Object> exPayload = Map.of(
                "orderIndex", 1,
                "code", "EX1",
                "title", "Dimensionner le caisson solaire",
                "objective", "Calculer le volume d'air et modéliser le caisson sous Fusion 360.",
                "deliverable", "Fichier Fusion 360 + fiche thermique"
        );
        MvcResult exRes = mockMvc.perform(post("/api/projects/P3/exercises")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(exPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code", is("EX1")))
                .andReturn();
        Long exerciseId = objectMapper.readTree(exRes.getResponse().getContentAsString()).get("id").asLong();

        // 3. Vérifier que P3 apparaît sur le catalogue public
        mockMvc.perform(get("/api/public/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].projectCode", hasItem("P3")));

        // 4. Supprimer l'exercice puis archiver P3
        mockMvc.perform(delete("/api/projects/P3/exercises/" + exerciseId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/projects/P3/active")
                        .param("active", "false")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active", is(false)));

        // 5. P3 archivé n'apparaît plus dans l'aperçu public
        mockMvc.perform(get("/api/public/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].projectCode", not(hasItem("P3"))));
    }
}
