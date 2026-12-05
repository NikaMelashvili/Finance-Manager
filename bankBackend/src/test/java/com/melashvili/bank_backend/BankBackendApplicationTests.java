package com.melashvili.bank_backend;

import com.melashvili.bank_backend.client.ModelClient;
import com.melashvili.bank_backend.exception.ApiException;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BankBackendApplicationTests {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ModelClient modelClient;

    @Test
    void protectedEndpointsRequireAuthentication() throws Exception {
        mvc.perform(get("/api/users/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/finance")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/finance").cookie(new Cookie("authToken", "not-a-jwt")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void registerLoginAndLogout() throws Exception {
        String email = uniqueEmail();
        Cookie cookie = register(email);

        mvc.perform(get("/api/users/me").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.hasProfilePicture").value(false));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email.toUpperCase() + "\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(cookie().httpOnly("authToken", true));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid email or password."));

        mvc.perform(post("/api/auth/logout"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("authToken", 0));
    }

    @Test
    void browserRequestsThroughTheProxyAreSameOrigin() throws Exception {
        // Browsers send Origin on POST. Behind nginx the Host header carries the public port,
        // and Spring must treat the request as same-origin rather than reject it as CORS.
        // Exactly what bankFrontend/nginx.conf forwards for a browser on http://localhost:3000.
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .header("Host", "localhost:3000")
                        .header("X-Forwarded-For", "172.18.0.1")
                        .header("Origin", "http://localhost:3000")
                        .content("{\"email\":\"" + uniqueEmail() + "\",\"password\":\"password123\"}"))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        // Behind a TLS-terminating proxy, which nginx passes through.
                        .header("Host", "app.example.com")
                        .header("X-Forwarded-Proto", "https")
                        .header("Origin", "https://app.example.com")
                        .content("{\"email\":\"nobody@example.com\",\"password\":\"password123\"}"))
                .andExpect(status().isUnauthorized());

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .header("Host", "localhost:3000")
                        .header("Origin", "https://evil.example.com")
                        .content("{\"email\":\"nobody@example.com\",\"password\":\"password123\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void registrationRejectsDuplicatesAndInvalidInput() throws Exception {
        String email = uniqueEmail();
        register(email);

        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password123\"}"))
                .andExpect(status().isConflict());

        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void financialRecordsAreScopedToTheirOwner() throws Exception {
        Cookie alice = register(uniqueEmail());
        Cookie bob = register(uniqueEmail());

        MvcResult created = mvc.perform(post("/api/finance").cookie(alice)
                        .contentType(MediaType.APPLICATION_JSON).content(record("2025-03-01", 400)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.monthlySpending").value(1900.0))
                .andExpect(jsonPath("$.debtToIncomeRatio").value(3.0))
                .andReturn();
        String id = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.id").toString();

        mvc.perform(post("/api/finance").cookie(alice)
                        .contentType(MediaType.APPLICATION_JSON).content(record("2025-03-15", 500)))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/finance").cookie(alice)).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/finance").cookie(bob)).andExpect(jsonPath("$", hasSize(0)));

        mvc.perform(put("/api/finance/" + id).cookie(bob)
                        .contentType(MediaType.APPLICATION_JSON).content(record("2025-03-01", 999)))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/finance/" + id).cookie(bob)).andExpect(status().isNotFound());

        mvc.perform(put("/api/finance/" + id).cookie(alice)
                        .contentType(MediaType.APPLICATION_JSON).content(record("2025-03-01", 600)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyDiscretionary").value(600.0));
        mvc.perform(delete("/api/finance/" + id).cookie(alice)).andExpect(status().isNoContent());
        mvc.perform(get("/api/finance").cookie(alice)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void financialRecordValidation() throws Exception {
        Cookie cookie = register(uniqueEmail());
        String future = LocalDate.now().plusMonths(2).toString();
        String invalid = record(future, 400).replace("\"medium\"", "\"reckless\"");

        mvc.perform(post("/api/finance").cookie(cookie).contentType(MediaType.APPLICATION_JSON).content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.month").exists())
                .andExpect(jsonPath("$.errors.riskAppetite").exists());
    }

    @Test
    void analysisAveragesModelPredictions() throws Exception {
        Cookie cookie = register(uniqueEmail());

        mvc.perform(post("/api/analysis").cookie(cookie)).andExpect(status().isBadRequest());
        mvc.perform(get("/api/analysis/latest").cookie(cookie)).andExpect(status().isNoContent());

        mvc.perform(post("/api/finance").cookie(cookie).contentType(MediaType.APPLICATION_JSON)
                .content(record("2025-01-01", 400))).andExpect(status().isCreated());
        mvc.perform(post("/api/finance").cookie(cookie).contentType(MediaType.APPLICATION_JSON)
                .content(record("2025-02-01", 600))).andExpect(status().isCreated());

        when(modelClient.predict(anyList())).thenReturn(List.of(300.0, 500.0));

        mvc.perform(post("/api/analysis").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendedDiscretionary").value(400.0))
                .andExpect(jsonPath("$.actualDiscretionary").value(500.0))
                .andExpect(jsonPath("$.monthsAnalysed").value(2))
                .andExpect(jsonPath("$.message", containsString("100 GEL over")));

        mvc.perform(get("/api/analysis/latest").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendedDiscretionary").value(400.0));
    }

    @Test
    void analysisReportsModelOutage() throws Exception {
        Cookie cookie = register(uniqueEmail());
        mvc.perform(post("/api/finance").cookie(cookie).contentType(MediaType.APPLICATION_JSON)
                .content(record("2025-01-01", 400))).andExpect(status().isCreated());

        when(modelClient.predict(anyList()))
                .thenThrow(new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "down"));

        mvc.perform(post("/api/analysis").cookie(cookie)).andExpect(status().isServiceUnavailable());
    }

    private Cookie register(String email) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"password123\"}"))
                .andExpect(status().isCreated())
                .andExpect(cookie().httpOnly("authToken", true))
                .andReturn();
        return result.getResponse().getCookie("authToken");
    }

    private static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private static String record(String month, double discretionary) {
        return """
                {"month":"%s","income":3000,"savings":10000,"creditUsage":1000,"loanBalance":8000,
                 "investmentPortfolio":5000,"monthlyEssentials":1500,"monthlyDiscretionary":%s,
                 "age":30,"creditScore":700,"riskAppetite":"medium","employmentStatus":"full-time",
                 "educationLevel":"bachelor's","longTermGoal":"buy house"}
                """.formatted(month, discretionary);
    }
}
