package sn.unipod.filrouge.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import sn.unipod.filrouge.dto.ProjectDtos.ArchitectureBlockDto;
import sn.unipod.filrouge.dto.ProjectDtos.HighlightSpecDto;
import sn.unipod.filrouge.dto.ProjectDtos.PdfInfoDto;
import sn.unipod.filrouge.model.Project;

import java.util.List;

@Component
public class ProjectSpecMapper {

    private final ObjectMapper objectMapper;

    public ProjectSpecMapper(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public List<String> parseStringList(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public List<ArchitectureBlockDto> parseArchitecture(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public List<HighlightSpecDto> parseHighlights(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public String toJson(Object value) {
        if (value == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalArgumentException("Impossible de sérialiser les spécifications du projet", e);
        }
    }

    public PdfInfoDto toPdfInfo(Project p) {
        if (p.getPdfUrl() == null || p.getPdfUrl().isBlank()) {
            return null;
        }
        return new PdfInfoDto(
                p.getPdfUrl(),
                p.getPdfFileName(),
                p.getPdfTitle(),
                p.getPdfPages(),
                p.getPdfMeta()
        );
    }
}
