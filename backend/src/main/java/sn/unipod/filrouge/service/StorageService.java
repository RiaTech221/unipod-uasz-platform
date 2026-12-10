package sn.unipod.filrouge.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class StorageService {

    private final Path rootDir;

    public StorageService(@Value("${app.storage.upload-dir}") String uploadDir) throws IOException {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.rootDir);
    }

    public StoredFile store(MultipartFile file, String subFolder) throws IOException {
        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "fichier");
        String ext = "";
        int dot = originalName.lastIndexOf('.');
        if (dot >= 0) {
            ext = originalName.substring(dot);
        }
        String storedName = UUID.randomUUID() + ext;
        Path targetFolder = rootDir.resolve(subFolder).normalize();
        Files.createDirectories(targetFolder);
        Path targetFile = targetFolder.resolve(storedName).normalize();
        if (!targetFile.startsWith(rootDir)) {
            throw new SecurityException("Chemin de stockage invalide");
        }
        Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
        String relativePath = subFolder + "/" + storedName;
        return new StoredFile(storedName, originalName, relativePath);
    }

    public Resource loadAsResource(String storagePath) throws MalformedURLException {
        Path file = rootDir.resolve(storagePath).normalize();
        if (!file.startsWith(rootDir) || !Files.exists(file)) {
            throw new IllegalArgumentException("Fichier introuvable");
        }
        return new UrlResource(file.toUri());
    }

    public void delete(String storagePath) {
        try {
            Path file = rootDir.resolve(storagePath).normalize();
            if (file.startsWith(rootDir)) {
                Files.deleteIfExists(file);
            }
        } catch (IOException ignored) {
        }
    }

    public record StoredFile(String fileName, String originalName, String storagePath) {}
}
