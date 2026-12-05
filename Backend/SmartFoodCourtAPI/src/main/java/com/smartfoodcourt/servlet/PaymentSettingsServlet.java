package com.smartfoodcourt.servlet;

import com.smartfoodcourt.util.DBConnection;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@WebServlet("/api/payment-settings")
public class PaymentSettingsServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    private void setCors(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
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
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCors(response);
        String sql = "SELECT merchant_name, upi_id, bank_name, account_number, ifsc_code, qr_image_url " +
                     "FROM payment_settings WHERE setting_id = 1";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            if (rs.next()) {
                response.getWriter().print("{" +
                        "\"merchantName\":\"" + escapeJson(rs.getString("merchant_name")) + "\"," +
                        "\"upiId\":\"" + escapeJson(rs.getString("upi_id")) + "\"," +
                        "\"bankName\":\"" + escapeJson(rs.getString("bank_name")) + "\"," +
                        "\"accountNumber\":\"" + escapeJson(rs.getString("account_number")) + "\"," +
                        "\"ifscCode\":\"" + escapeJson(rs.getString("ifsc_code")) + "\"," +
                        "\"qrImageUrl\":\"" + escapeJson(rs.getString("qr_image_url")) + "\"" +
                        "}");
            } else {
                response.getWriter().print("{\"merchantName\":\"Smart Food Court\",\"upiId\":\"smartfoodcourt@upi\",\"bankName\":\"\",\"accountNumber\":\"\",\"ifscCode\":\"\",\"qrImageUrl\":\"\"}");
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCors(response);
        String body = readBody(request);

        String merchantName = extractString(body, "\"merchantName\"\\s*:\\s*\"([^\"]*)\"", "Smart Food Court");
        String upiId = extractString(body, "\"upiId\"\\s*:\\s*\"([^\"]*)\"", "");
        String bankName = extractString(body, "\"bankName\"\\s*:\\s*\"([^\"]*)\"", "");
        String accountNumber = extractString(body, "\"accountNumber\"\\s*:\\s*\"([^\"]*)\"", "");
        String ifscCode = extractString(body, "\"ifscCode\"\\s*:\\s*\"([^\"]*)\"", "");
        String qrImageUrl = extractString(body, "\"qrImageUrl\"\\s*:\\s*\"([^\"]*)\"", "");

        String sql = "INSERT INTO payment_settings (setting_id, merchant_name, upi_id, bank_name, account_number, ifsc_code, qr_image_url) " +
                     "VALUES (1, ?, ?, ?, ?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE merchant_name=?, upi_id=?, bank_name=?, account_number=?, ifsc_code=?, qr_image_url=?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, merchantName);
            ps.setString(2, upiId);
            ps.setString(3, bankName);
            ps.setString(4, accountNumber);
            ps.setString(5, ifscCode);
            ps.setString(6, qrImageUrl);
            ps.setString(7, merchantName);
            ps.setString(8, upiId);
            ps.setString(9, bankName);
            ps.setString(10, accountNumber);
            ps.setString(11, ifscCode);
            ps.setString(12, qrImageUrl);
            ps.executeUpdate();

            response.getWriter().print("{\"success\":true}");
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