package com.levisystem.server;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import javax.sql.DataSource;
import java.sql.SQLException;

@SpringBootTest
class ServerApplicationTests {

    @Autowired
    Environment environment;

    @Autowired
    DataSource dataSource;

    @Test
    void checkDatabaseConfig() throws SQLException {
        System.out.println("========== DB CONFIG ==========");
        System.out.println("DB_USERNAME = " + environment.getProperty("DB_USERNAME"));
        System.out.println("DATASOURCE_USERNAME = " + environment.getProperty("spring.datasource.username"));
        System.out.println("DATASOURCE_URL = " + environment.getProperty("spring.datasource.url"));
        System.out.println("DATA SOURCE CLASS = " + dataSource.getClass().getName());
        System.out.println("===============================");
    }
}