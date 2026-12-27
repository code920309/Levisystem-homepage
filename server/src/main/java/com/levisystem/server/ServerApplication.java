package com.levisystem.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

@SpringBootApplication
public class ServerApplication {

	public static void main(String[] args) {
		ConfigurableApplicationContext context = SpringApplication.run(ServerApplication.class, args);
		if (context.getEnvironment().getProperty("app.site-assets.migrate", Boolean.class, false)) {
			SpringApplication.exit(context);
		}
	}

}
