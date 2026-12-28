package sn.unipod.filrouge.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.List;

/**
 * Supprime automatiquement l'ancienne contrainte unique (project_id, report_date)
 * afin d'autoriser un rapport indépendant par exercice sur une même date.
 */
@Component
public class DailyReportConstraintMigration {

    private static final Logger log = LoggerFactory.getLogger(DailyReportConstraintMigration.class);

    private final JdbcTemplate jdbcTemplate;
    private final DataSource dataSource;

    public DailyReportConstraintMigration(JdbcTemplate jdbcTemplate, DataSource dataSource) {
        this.jdbcTemplate = jdbcTemplate;
        this.dataSource = dataSource;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void migrateUniqueConstraint() {
        try (Connection conn = dataSource.getConnection()) {
            String product = conn.getMetaData().getDatabaseProductName().toLowerCase();
            if (product.contains("postgresql")) {
                migratePostgres();
            } else if (product.contains("h2")) {
                migrateH2();
            }
        } catch (Exception e) {
            log.warn("Migration contrainte daily_reports ignorée : {}", e.getMessage());
        }
    }

    private void migratePostgres() {
        List<String> oldConstraints = jdbcTemplate.queryForList(
                """
                SELECT con.conname
                FROM pg_constraint con
                JOIN pg_class rel ON rel.oid = con.conrelid
                JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
                WHERE rel.relname = 'daily_reports'
                  AND con.contype = 'u'
                  AND array_length(con.conkey, 1) = 2
                """,
                String.class
        );
        for (String name : oldConstraints) {
            log.info("Suppression ancienne contrainte unique PostgreSQL : {}", name);
            jdbcTemplate.execute("ALTER TABLE daily_reports DROP CONSTRAINT IF EXISTS \"" + name + "\"");
        }
    }

    private void migrateH2() {
        List<String> oldConstraints = jdbcTemplate.queryForList(
                """
                SELECT tc.CONSTRAINT_NAME
                FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
                JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
                  ON tc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
                  AND tc.TABLE_NAME = kcu.TABLE_NAME
                WHERE LOWER(tc.TABLE_NAME) = 'daily_reports'
                  AND tc.CONSTRAINT_TYPE = 'UNIQUE'
                GROUP BY tc.CONSTRAINT_NAME
                HAVING COUNT(kcu.COLUMN_NAME) = 2
                """,
                String.class
        );
        for (String name : oldConstraints) {
            log.info("Suppression ancienne contrainte unique H2 : {}", name);
            jdbcTemplate.execute("ALTER TABLE daily_reports DROP CONSTRAINT IF EXISTS \"" + name + "\"");
        }
    }
}
