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

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndPublicIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicOverviewReturnsDynamicProjectsWithSpecs() throws Exception {
        mockMvc.perform(get("/api/public/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))))
                .andExpect(jsonPath("$[0].projectCode", is("P1")))
                .andExpect(jsonPath("$[0].category", is("SANTÉ · EMBARQUÉ")))
                .andExpect(jsonPath("$[0].tags", hasItem("ESP32")))
                .andExpect(jsonPath("$[0].architecture", hasSize(4)))
                .andExpect(jsonPath("$[0].highlights", hasSize(4)))
                .andExpect(jsonPath("$[0].controls", hasSize(4)))
                .andExpect(jsonPath("$[0].exercises", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void publicAnnouncementsAreAccessibleWithoutAuth() throws Exception {
        mockMvc.perform(get("/api/public/announcements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))))
                .andExpect(jsonPath("$[0].pinned", is(true)));
    }

    @Test
    void adminLoginReturnsJwtAndCanFetchProfile() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "email", "admin@unipod.sn",
                "password", "AdminUniPod2026!"
        ));

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.user.role", is("ADMIN")))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = json.get("token").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("admin@unipod.sn")))
                .andExpect(jsonPath("$.role", is("ADMIN")));
    }

    @Test
    void protectedEndpointRejectsAnonymousRequest() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isForbidden());
    }
}
