package com.smartfoodcourt.servlet;

import com.smartfoodcourt.util.DBConnection;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.BufferedReader;
import java.io.IOException;
import java.sql.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@WebServlet("/api/auth")
public class AuthServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    private void setCors(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
    }

    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        setCors(resp);
        resp.setStatus(HttpServletResponse.SC_OK);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCors(response);
        String body = readBody(request);
        String action = extractString(body, "\"action\"\\s*:\\s*\"([^\"]+)\"", "LOGIN");
        String email = extractString(body, "\"email\"\\s*:\\s*\"([^\"]+)\"", "").trim().toLowerCase();
        String password = extractString(body, "\"password\"\\s*:\\s*\"([^\"]+)\"", "");

        if (email.isEmpty() || password.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"success\":false,\"error\":\"Email and password are required.\"}");
            return;
        }

        try (Connection conn = DBConnection.getConnection()) {
            if ("REGISTER".equalsIgnoreCase(action)) {
                String fullName = extractString(body, "\"fullName\"\\s*:\\s*\"([^\"]+)\"", "Customer").trim();
                String insertSql = "INSERT INTO users (full_name, email, password, role, outlet_id) VALUES (?, ?, ?, 'CUSTOMER', NULL)";
                try (PreparedStatement ps = conn.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, fullName);
                    ps.setString(2, email);
                    ps.setString(3, password);
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        keys.next();
                        int userId = keys.getInt(1);
                        response.setStatus(HttpServletResponse.SC_CREATED);
                        response.getWriter().print("{\"success\":true,\"user\":{\"userId\":" + userId +
                                ",\"fullName\":\"" + escapeJson(fullName) + "\"," +
                                "\"email\":\"" + escapeJson(email) + "\"," +
                                "\"role\":\"CUSTOMER\",\"outletId\":null}}");
                    }
                } catch (SQLIntegrityConstraintViolationException dup) {
                    response.setStatus(HttpServletResponse.SC_CONFLICT);
                    response.getWriter().print("{\"success\":false,\"error\":\"An account with this email already exists.\"}");
                }
                return;
            }

            String sql = "SELECT u.user_id, u.full_name, u.email, u.role, u.outlet_id, o.outlet_name " +
                         "FROM users u LEFT JOIN outlets o ON u.outlet_id = o.outlet_id " +
                         "WHERE u.email = ? AND u.password = ?";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, email);
                ps.setString(2, password);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        int outletId = rs.getInt("outlet_id");
                        String outletIdJson = rs.wasNull() ? "null" : String.valueOf(outletId);
                        String outletName = rs.getString("outlet_name");

                        response.getWriter().print("{\"success\":true,\"user\":{" +
                                "\"userId\":" + rs.getInt("user_id") + "," +
                                "\"fullName\":\"" + escapeJson(rs.getString("full_name")) + "\"," +
                                "\"email\":\"" + escapeJson(rs.getString("email")) + "\"," +
                                "\"role\":\"" + escapeJson(rs.getString("role")) + "\"," +
                                "\"outletId\":" + outletIdJson + "," +
                                "\"outletName\":\"" + escapeJson(outletName) + "\"}}");
                    } else {
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().print("{\"success\":false,\"error\":\"Invalid email or password.\"}");
                    }
                }
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private String readBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = req.getReader()) {
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private String extractString(String json, String regex, String fallback) {
        Matcher m = Pattern.compile(regex).matcher(json);
        return m.find() ? m.group(1) : fallback;
    }

    private String escapeJson(String val) {
        if (val == null) return "";
        return val.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}