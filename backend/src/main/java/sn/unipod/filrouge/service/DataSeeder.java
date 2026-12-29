package sn.unipod.filrouge.service;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import sn.unipod.filrouge.dto.ProjectDtos.ArchitectureBlockDto;
import sn.unipod.filrouge.dto.ProjectDtos.HighlightSpecDto;
import sn.unipod.filrouge.model.Announcement;
import sn.unipod.filrouge.model.Exercise;
import sn.unipod.filrouge.model.Project;
import sn.unipod.filrouge.model.User;
import sn.unipod.filrouge.model.enums.Role;
import sn.unipod.filrouge.repository.AnnouncementRepository;
import sn.unipod.filrouge.repository.ExerciseRepository;
import sn.unipod.filrouge.repository.ProjectRepository;
import sn.unipod.filrouge.repository.UserRepository;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProjectRepository projectRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;
    private final AnnouncementRepository announcementRepository;
    private final PasswordEncoder passwordEncoder;
    private final CredentialGeneratorService credentialGenerator;
    private final ProjectSpecMapper specMapper;

    public DataSeeder(
            ProjectRepository projectRepository,
            ExerciseRepository exerciseRepository,
            UserRepository userRepository,
            AnnouncementRepository announcementRepository,
            PasswordEncoder passwordEncoder,
            CredentialGeneratorService credentialGenerator,
            ProjectSpecMapper specMapper) {
        this.projectRepository = projectRepository;
        this.exerciseRepository = exerciseRepository;
        this.userRepository = userRepository;
        this.announcementRepository = announcementRepository;
        this.passwordEncoder = passwordEncoder;
        this.credentialGenerator = credentialGenerator;
        this.specMapper = specMapper;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (projectRepository.count() > 0) {
            ensureProjectSpecs();
            ensureAdditionalExercises();
            ensureDefaultAnnouncements();
            return;
        }

        // 1. Projets P1 et P2
        Project p1 = projectRepository.save(new Project(
                "P1",
                "Smart MED BOX",
                "Boîtier électronique de rappel de médicaments coordonné par ESP32, module RTC DS3231, écran LCD, LED/buzzer, bouton d'acquittement et 4 compartiments (Matin, Midi, Soir, Nuit) modélisé sous Fusion 360."
        ));

        Project p2 = projectRepository.save(new Project(
                "P2",
                "Smart AGRO Station",
                "Station d'arrosage automatique avec bac de culture en contreplaqué (découpe laser), pompe 12V, réservoir recyclé, capteur d'humidité du sol, support en L et boîtier électronique étanche modélisé sous Fusion 360."
        ));

        // 2. Exercices séquentiels P1 (Smart MED BOX)
        exerciseRepository.saveAll(List.of(
                new Exercise(p1, 1, "EX1", "Mesurer les composants réels",
                        "Relever au pied à coulisse les dimensions (L, l, H / Ø, entraxes, accès USB) de l'ESP32, du module RTC, de l'écran LCD, de la LED, du buzzer et du bouton.",
                        "Fiche de mesures complétée + volumes simplifiés des composants dans Fusion 360"),
                new Exercise(p1, 2, "EX2", "Créer les volumes simples dans Fusion 360",
                        "Dessiner les esquisses (L×l ou Ø), extruder les encombrements et nommer clairement chaque volume (ESP32_simplifié, Ecran_LCD, Buzzer...).",
                        "Fichiers Fusion 360 individuels des volumes d'encombrement"),
                new Exercise(p1, 3, "EX3", "Positionner les composants dans le boîtier",
                        "Définir les deux zones (4 compartiments Matin/Midi/Soir/Nuit à l'avant, zone électronique isolée à l'arrière) et placer les volumes 3D sans chevauchement.",
                        "Plan d'implantation et volumes positionnés dans Fusion 360"),
                new Exercise(p1, 4, "EX4", "Créer les couvercles (électronique & compartiments)",
                        "Préparer le couvercle de commande (fenêtre LCD, LED, buzzer, bouton) et le couvercle des 4 compartiments avec languette d'ouverture manuelle et gravure Matin/Midi/Soir/Nuit.",
                        "Couvercles modélisés et cotés dans Fusion 360"),
                new Exercise(p1, 5, "EX5", "Vérifier l'implantation et finaliser l'assemblage",
                        "Contrôler la séparation des zones, l'encombrement, l'accessibilité USB/alimentation et le passage des câbles.",
                        "Fichier Fusion 360 d'assemblage final + captures annotées")
        ));

        // 3. Exercices séquentiels P2 (Smart AGRO Station)
        exerciseRepository.saveAll(List.of(
                new Exercise(p2, 1, "EX1", "Mesurer les composants réels",
                        "Relever les dimensions réelles du bac de culture, de la pompe 12V, du réservoir, du capteur d'humidité, de l'ESP32, du relais, du LCD et de l'alimentation 12V-5A.",
                        "Fiche de mesures complète + volumes d'encombrement"),
                new Exercise(p2, 2, "EX2", "Implanter les éléments de la Smart Agro Station",
                        "Tracer le plan d'implantation à l'échelle sur la planche, séparer les circuits eau et électricité, et valider en vue de dessus et isométrique.",
                        "1 fichier Fusion 360 + 2 captures (dessus et isométrique)"),
                new Exercise(p2, 3, "EX3", "Modéliser la planche, le panneau en L et le bac de culture",
                        "Modéliser 01_base_contreplaque (500×350×10 mm), 02_panneau_contreplaque, équerres, pieds, et le bac de culture découpe laser 5 mm avec 4 pattes intégrées.",
                        "Planche 3D, panneau vertical, bac de culture et perçages à l'échelle"),
                new Exercise(p2, 4, "EX4", "Concevoir le boîtier électronique et le couvercle de commande",
                        "Modéliser le corps du boîtier (ESP32, relais, colonnettes), le couvercle (fenêtre LCD 84×28 mm, LED Ø8, Buzzer Ø16, Bouton Ø12, 4 presse-étoupes) et fixer sur le panneau.",
                        "Boîtier et couvercle assemblés et fixés sur le panneau"),
                new Exercise(p2, 5, "EX5", "Créer les petites pièces de fixation et assembler le prototype",
                        "Modéliser le support de pompe, le clip de tuyau et le guide de capteur, puis assembler le prototype complet dans Fusion 360.",
                        "Fichier Fusion 360 complet + captures dessus/face/isométrique")
        ));

        // 4. Compte Admin (formateur)
        User admin = new User();
        admin.setFirstName("Formateur");
        admin.setLastName("UniPod");
        admin.setEmail("admin@unipod.sn");
        admin.setEmailGenerated(false);
        admin.setPasswordHash(passwordEncoder.encode("AdminUniPod2026!"));
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);

        // 5. Seed des 18 participants (feuille de présence UniPod UASZ - PNUD)
        // P1 : Smart MED BOX (7 participants)
        seedParticipant("Dieydy", "Dembele", "77 143 19 23", null, p1);
        seedParticipant("Diouwératou", "Ba", null, "d.b43@zig.univ.sn", p1);
        seedParticipant("Ibrahima", "Gueye", "77 144 71 12", null, p1);
        seedParticipant("Babacar", "Badji", "77 892 02 00", null, p1);
        seedParticipant("Abdoul Aziz", "Diallo", "77 475 31 75", null, p1);
        seedParticipant("Magath", "Sow", "77 946 01 61", null, p1);
        seedParticipant("Mariama", "Sarr", "76 834 01 63", null, p1);

        // P2 : Smart AGRO Station (8 participants)
        seedParticipant("Assane", "Samb", "78 535 28 31", null, p2);
        seedParticipant("Amath", "Ndao", "77 455 47 50", null, p2);
        seedParticipant("Souleymane", "Ba", "78 018 47 22", null, p2);
        seedParticipant("Abdoul Karim", "Fall", "77 867 81 72", null, p2);
        seedParticipant("Tassembou", "Biaye", "78 267 85 03", null, p2);
        seedParticipant("El Hadj Malick", "Seck", "77 734 55 91", null, p2);
        seedParticipant("Ibrahima", "Diallo", null, null, p2);
        seedParticipant("Amadou", "Diallo", null, null, p2);

        // Non affectés (3 participants)
        seedParticipant("Anta", "Dieye", "77 515 21 00", null, null);
        seedParticipant("Aminata", "Diop", "78 137 66 91", null, null);
        seedParticipant("Ibrahima", "Sylla", "77 518 63 53", null, null);

        ensureProjectSpecs();
        ensureAdditionalExercises();
        ensureDefaultAnnouncements();
    }

    private void ensureProjectSpecs() {
        projectRepository.findByCodeIgnoreCase("P1").ifPresent(p1 -> {
            if (p1.getCategory() == null) {
                p1.setDisplayOrder(1);
                p1.setCategory("SANTÉ · EMBARQUÉ");
                p1.setBadge("Boîtier médical");
                p1.setPhotoUrl("/photos/p1.jpg");
                p1.setPdfUrl("/docs/Smart_MED_BOX_CAO_Fusion360.pdf");
                p1.setPdfFileName("Smart_MED_BOX_CAO_Fusion360.pdf");
                p1.setPdfTitle("Cahier CAO — Smart MED BOX");
                p1.setPdfPages("20 pages");
                p1.setPdfMeta("Module 1 · Modélisation paramétrique 3D (5 h)");
                p1.setTagsJson(specMapper.toJson(List.of("ESP32", "RTC DS3231", "Écran LCD", "LED + Buzzer", "4 Compartiments")));
                p1.setArchitectureJson(specMapper.toJson(List.of(
                        new ArchitectureBlockDto("01", "Temps · RTC DS3231", "Déclenche les rappels aux horaires prévus."),
                        new ArchitectureBlockDto("02", "Alerte · LED + Buzzer", "Signal visuel (Ø5 mm) et sonore au moment de la prise."),
                        new ArchitectureBlockDto("03", "Affichage · Écran LCD", "Affiche l'heure et les consignes (fenêtre 72 × 25 mm)."),
                        new ArchitectureBlockDto("04", "Acquittement · Bouton", "Bouton poussoir Ø16 mm enregistré par l'ESP32.")
                )));
                p1.setHighlightsJson(specMapper.toJson(List.of(
                        new HighlightSpecDto("Boîtier principal", "240 × 180 × 90 mm (parois 3 mm, cloison centrale)"),
                        new HighlightSpecDto("Zone médicaments (avant)", "4 cases : Matin · Midi · Soir · Nuit (53,25 mm / case)"),
                        new HighlightSpecDto("Couvercle électronique", "233,2 × 92,7 × 3 mm — LCD 72×25, LED Ø5, Bouton Ø16"),
                        new HighlightSpecDto("Couvercle compartiments", "233,2 × 79,7 × 3 mm — languette 20 × 6,4 mm")
                )));
                p1.setControlsJson(specMapper.toJson(List.of(
                        "Médicaments totalement isolés de la zone électronique",
                        "Aucun chevauchement entre composants et parois",
                        "Port USB, alimentation et commandes accessibles",
                        "Jeu de câblage prévu vers le couvercle arrière"
                )));
                projectRepository.save(p1);
            }
        });

        projectRepository.findByCodeIgnoreCase("P2").ifPresent(p2 -> {
            if (p2.getCategory() == null) {
                p2.setDisplayOrder(2);
                p2.setCategory("AGRITECH · ARROSAGE");
                p2.setBadge("Station autonome");
                p2.setPhotoUrl("/photos/p2.jpg");
                p2.setPdfUrl("/docs/Smart_AGRO_Station_CAO_Fusion360.pdf");
                p2.setPdfFileName("Smart_AGRO_Station_CAO_Fusion360.pdf");
                p2.setPdfTitle("Cahier CAO — Smart AGRO Station");
                p2.setPdfPages("25 pages");
                p2.setPdfMeta("Module 1 · CAO Fusion 360 & Découpe laser");
                p2.setTagsJson(specMapper.toJson(List.of("ESP32 + Relais", "Pompe 12V", "Bac Laser 5mm", "Capteur Sol", "Support en L")));
                p2.setArchitectureJson(specMapper.toJson(List.of(
                        new ArchitectureBlockDto("01", "Culture · Bac & Capteur", "Bac rectangulaire 4 plants + sonde d'humidité du sol."),
                        new ArchitectureBlockDto("02", "Électronique · Boîtier", "Boîtier fermé démontable (ESP32, relais, alim 12 V – 5 A)."),
                        new ArchitectureBlockDto("03", "Arrosage · Circuit eau", "Bouteille recyclée → pompe 12 V → tuyau perforé 4 points."),
                        new ArchitectureBlockDto("04", "Structure · Support en L", "Base + panneau vertical reliés par 3 équerres et 4 pieds.")
                )));
                p2.setHighlightsJson(specMapper.toJson(List.of(
                        new HighlightSpecDto("Support en L (bois)", "Base & panneau contreplaqué 500 × 350 × 10 mm + 3 équerres"),
                        new HighlightSpecDto("Bac de culture (laser)", "Contreplaqué 5 mm, 4 pattes extérieures (trous Ø5,5 mm)"),
                        new HighlightSpecDto("Boîtier électronique", "190 × 130 mm — LCD 84×28, LED Ø8, Buzzer Ø16, Bouton Ø12"),
                        new HighlightSpecDto("Équerres & Pieds", "Équerre 50 × 47 × 30 mm (ép. 3) · Pieds Ø24 × 8 mm")
                )));
                p2.setControlsJson(specMapper.toJson(List.of(
                        "Planche de base et panneau vertical solidaires à 90°",
                        "Chemins d'eau tenus à l'écart de l'alimentation 12 V",
                        "Pompe, réservoir et port USB facilement accessibles",
                        "Tuyaux sans pli ni pincement, fils guidés par clips"
                )));
                projectRepository.save(p2);
            }
        });
    }

    private void ensureDefaultAnnouncements() {
        if (announcementRepository.count() > 0) {
            return;
        }
        User admin = userRepository.findByEmailIgnoreCase("admin@unipod.sn").orElse(null);

        Announcement a1 = new Announcement();
        a1.setTitle("Bienvenue sur la plateforme UniPod UASZ v2");
        a1.setContent("Les projets, cotes CAO, exercices et annonces d'atelier sont désormais gérés dynamiquement. Pensez à mettre à jour votre rapport quotidien après chaque séance.");
        a1.setCategory("INFO");
        a1.setPinned(true);
        a1.setPublicVisible(true);
        a1.setAuthor(admin);
        announcementRepository.save(a1);

        Announcement a2 = new Announcement();
        a2.setTitle("Préparation des prototypes & restitution scientifique");
        a2.setContent("Les chefs de groupe peuvent utiliser le pré-remplissage automatique dans l'onglet Restitution pour consolider leurs rapports quotidiens avant export PDF.");
        a2.setCategory("SOUTENANCE");
        a2.setPinned(false);
        a2.setPublicVisible(true);
        a2.setAuthor(admin);
        announcementRepository.save(a2);
    }

    private void ensureAdditionalExercises() {
        projectRepository.findByCodeIgnoreCase("P2").ifPresent(p2 -> {
            addExerciseIfMissing(p2, 6, "EX6",
                    "Fabrication : impression 3D du boîtier et découpe laser",
                    "Imprimer le boîtier électronique en 3D, découper le couvercle de façade et le bac de culture au laser, puis assembler la structure physique.",
                    "Boîtier imprimé en 3D, couvercle découpé au laser et station assemblée");
            addExerciseIfMissing(p2, 7, "EX7",
                    "Soudure, câblage et intégration électronique dans le boîtier",
                    "Souder les connexions (LED verte, buzzer, potentiomètre, alimentations) et câbler l'ESP32 FireBeetle, le DHT22 (D5), la sonde sol (A2), le capteur eau (36/27), le potentiomètre (34), les 2 relais (26 et 25) et le LCD I2C (21/22).",
                    "Boîtier électronique soudé, câblé et testé électriquement");
            addExerciseIfMissing(p2, 8, "EX8",
                    "Programmation ESP32, logique d'arrosage et communication MQTT",
                    "Programmer l'ESP32 (mesure toutes les 2 s, arrosage auto selon le seuil du potentiomètre, réserve mini 15 %, durée limite 60 s + repos 5 min, remplissage auto à 90 %, LCD, alertes LED/buzzer et Wi-Fi/MQTT).",
                    "Programme Arduino complet et validé téléversé sur la FireBeetle 2 ESP32-E");
            addExerciseIfMissing(p2, 9, "EX9",
                    "Développement et déploiement de l'application web de pilotage à distance",
                    "Concevoir et mettre en ligne l'application web temps réel reliée à l'ESP32 en Wi-Fi/MQTT pour afficher les mesures et piloter l'arrosage depuis téléphone ou PC.",
                    "Application web en ligne (smart-agro-station.vercel.app) synchronisée en direct");
            addExerciseIfMissing(p2, 10, "EX10",
                    "Essais finaux, validation, poster scientifique et restitution",
                    "Réaliser les essais de validation (arrosage 0–2 s sur sol sec, arrêt 60–62 s + repos 5 min, blocage sous 15 % + alarme, remplissage à 90 %), finaliser le poster scientifique et préparer la démonstration.",
                    "Prototype validé, poster scientifique imprimé et pitch prêt");
        });
    }

    private void addExerciseIfMissing(Project project, int orderIndex, String code, String title, String objective, String deliverable) {
        if (!exerciseRepository.existsByProjectIdAndCode(project.getId(), code)) {
            exerciseRepository.save(new Exercise(project, orderIndex, code, title, objective, deliverable));
        }
    }

    private void seedParticipant(String firstName, String lastName, String phone, String email, Project project) {
        User u = new User();
        u.setFirstName(firstName);
        u.setLastName(lastName);
        u.setPhone(phone);
        if (email == null || email.isBlank()) {
            u.setEmail(credentialGenerator.generateUniqueEmail(firstName, lastName));
            u.setEmailGenerated(true);
        } else {
            u.setEmail(email.trim());
            u.setEmailGenerated(false);
        }
        String plain = credentialGenerator.generateInitialPassword();
        u.setPasswordHash(passwordEncoder.encode(plain));
        u.setGeneratedPasswordPlain(plain);
        u.setRole(Role.MEMBRE);
        u.setProject(project);
        userRepository.save(u);
    }
}
