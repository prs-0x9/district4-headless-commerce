package com.district4.commerce.security;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Acts as a browser against a real server. MockMvc's csrf() helper swaps out the CSRF
 * cookie code, so this is the only place the real cookies are tested.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "app.admin.email=admin@example.com",
    "app.admin.password=correct-horse-battery"
})
class SessionCookieTest {

    private static final String LOGIN =
        "{\"email\":\"admin@example.com\",\"password\":\"correct-horse-battery\"}";

    @LocalServerPort private int port;

    private final HttpClient client = HttpClient.newHttpClient();
    private final Map<String, String> cookies = new HashMap<>();

    @Test
    void signInFlowWithRealCookies() throws Exception {
        // First visit: not signed in, but the CSRF cookie arrives
        assertThat(send("GET", "/api/auth/me", null, false).statusCode()).isEqualTo(204);
        assertThat(cookies).containsKey("XSRF-TOKEN");

        // Login is refused without the matching header, then works with it
        assertThat(send("POST", "/api/auth/login", LOGIN, false).statusCode()).isEqualTo(403);
        HttpResponse<String> login = send("POST", "/api/auth/login", LOGIN, true);
        assertThat(login.statusCode()).isEqualTo(200);
        assertThat(login.headers().allValues("Set-Cookie"))
            .anySatisfy(c -> assertThat(c).startsWith("JSESSIONID=").contains("HttpOnly"));

        // The session cookie alone now identifies the admin
        assertThat(send("GET", "/api/auth/me", null, false).body()).contains("\"role\":\"ADMIN\"");
        assertThat(send("GET", "/api/orders", null, false).statusCode()).isEqualTo(200);

        // Logging out kills the session on the server, even if someone kept the old cookie
        String oldSession = cookies.get("JSESSIONID");
        assertThat(send("POST", "/api/auth/logout", null, true).statusCode()).isEqualTo(204);
        cookies.put("JSESSIONID", oldSession);
        assertThat(send("GET", "/api/orders", null, false).statusCode()).isEqualTo(401);
    }

    private HttpResponse<String> send(String method, String path, String body, boolean withCsrf) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
            .method(method, body == null
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(body))
            .header("Content-Type", "application/json");
        if (!cookies.isEmpty()) {
            request.header("Cookie", cookies.entrySet().stream()
                .map(c -> c.getKey() + "=" + c.getValue()).collect(Collectors.joining("; ")));
        }
        if (withCsrf) {
            request.header("X-XSRF-TOKEN", cookies.get("XSRF-TOKEN"));
        }

        HttpResponse<String> response = client.send(request.build(), HttpResponse.BodyHandlers.ofString());
        for (String header : response.headers().allValues("Set-Cookie")) {
            String[] pair = header.split(";", 2)[0].split("=", 2);
            if (pair[1].isEmpty()) {
                cookies.remove(pair[0]);
            } else {
                cookies.put(pair[0], pair[1]);
            }
        }
        return response;
    }
}
