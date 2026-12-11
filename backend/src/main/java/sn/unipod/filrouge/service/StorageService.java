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
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class StorageService {

    private static final long MAX_FILE_SIZE_BYTES = 20L * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".svg", ".pdf"
    );

    private final Path rootDir;

    public StorageService(@Value("${app.storage.upload-dir}") String uploadDir) throws IOException {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.rootDir);
    }

    public PreparedFile prepareForDatabase(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Le fichier sélectionné est vide");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("Le fichier dépasse la taille maximale autorisée (20 Mo)");
        }

        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "fichier");
        String ext = extractExtension(originalName);
        String contentType = resolveContentType(file.getContentType(), ext);

        boolean allowedByType = contentType.startsWith("image/") || "application/pdf".equals(contentType);
        boolean allowedByExt = ALLOWED_EXTENSIONS.contains(ext);
        if (!allowedByType && !allowedByExt) {
            throw new IllegalArgumentException("Format non supporté. Formats acceptés : images (PNG, JPG, WEBP, GIF) et documents PDF.");
        }

        String storedName = UUID.randomUUID() + ext;
        byte[] bytes = file.getBytes();
        return new PreparedFile(storedName, originalName, contentType, bytes.length, "db://" + storedName, bytes);
    }

    private String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot >= 0 && dot < filename.length() - 1) {
            return filename.substring(dot).toLowerCase(Locale.ROOT);
        }
        return "";
    }

    private String resolveContentType(String rawContentType, String ext) {
        if (rawContentType != null && !rawContentType.isBlank()
                && !"application/octet-stream".equalsIgnoreCase(rawContentType)) {
            return rawContentType.toLowerCase(Locale.ROOT);
        }
        return switch (ext) {
            case ".pdf" -> "application/pdf";
            case ".png" -> "image/png";
            case ".jpg", ".jpeg" -> "image/jpeg";
            case ".webp" -> "image/webp";
            case ".gif" -> "image/gif";
            case ".svg" -> "image/svg+xml";
            case ".bmp" -> "image/bmp";
            default -> "application/octet-stream";
        };
    }

    public StoredFile store(MultipartFile file, String subFolder) throws IOException {
        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "fichier");
        String ext = extractExtension(originalName);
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
        if (storagePath == null || storagePath.startsWith("db://")) {
            return;
        }
        try {
            Path file = rootDir.resolve(storagePath).normalize();
            if (file.startsWith(rootDir)) {
                Files.deleteIfExists(file);
            }
        } catch (IOException ignored) {
        }
    }

    public record StoredFile(String fileName, String originalName, String storagePath) {}

    public record PreparedFile(
            String fileName,
            String originalName,
            String contentType,
            long fileSize,
            String storagePath,
            byte[] bytes
    ) {}
}
