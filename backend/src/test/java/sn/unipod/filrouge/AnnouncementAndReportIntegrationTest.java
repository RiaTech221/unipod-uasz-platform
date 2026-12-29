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

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AnnouncementAndReportIntegrationTest {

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
    void adminCanManageAnnouncementsAndSubmitDailyReportFlow() throws Exception {
        String token = loginAsAdmin();

        // 1. Créer une annonce
        Map<String, Object> annPayload = Map.of(
                "title", "Soutenance finale vendredi 10h",
                "content", "Merci de finaliser vos exports PDF et démonstrations prototypes.",
                "category", "SOUTENANCE",
                "pinned", true,
                "publicVisible", true
        );
        MvcResult annRes = mockMvc.perform(post("/api/announcements")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(annPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Soutenance finale vendredi 10h")))
                .andReturn();
        Long annId = objectMapper.readTree(annRes.getResponse().getContentAsString()).get("id").asLong();

        // 2. Vérifier la présence de l'annonce dans le dashboard
        MvcResult dashRes = mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.announcements[*].title", hasItem("Soutenance finale vendredi 10h")))
                .andReturn();

        JsonNode dash = objectMapper.readTree(dashRes.getResponse().getContentAsString());
        Long p1Id = dash.get("projects").get(0).get("id").asLong();
        Long ex1Id = dash.get("projects").get(0).get("exercises").get(0).get("id").asLong();

        // 3. Soumettre un rapport quotidien avec blocage
        Map<String, Object> reportPayload = Map.of(
                "projectId", p1Id,
                "exerciseId", ex1Id,
                "reportDate", LocalDate.now().toString(),
                "progressPercent", 45,
                "nextSteps", "Finaliser les cotes du couvercle électronique",
                "notes", "Séance productive au fablab",
                "tasks", List.of(Map.of("label", "Relevé au pied à coulisse", "completed", true, "sortOrder", 0)),
                "attendances", List.of(),
                "blockers", List.of(Map.of("description", "Manque un écran LCD I2C", "severity", "MOYEN", "status", "OUVERT"))
        );

        MvcResult repRes = mockMvc.perform(post("/api/reports")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reportPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progressPercent", is(45)))
                .andExpect(jsonPath("$.blockers", hasSize(1)))
                .andReturn();

        Long blockerId = objectMapper.readTree(repRes.getResponse().getContentAsString())
                .get("blockers").get(0).get("id").asLong();

        // 4. Basculer le blocage en RESOLU
        mockMvc.perform(patch("/api/blockers/" + blockerId + "/toggle")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("RESOLU")));

        // 5. Pré-remplir la restitution scientifique depuis les rapports quotidiens
        mockMvc.perform(post("/api/scientific-reports/P1/prefill")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.methodsText", containsString("Relevé au pied à coulisse")));

        // 6. Supprimer l'annonce de test
        mockMvc.perform(delete("/api/announcements/" + annId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
