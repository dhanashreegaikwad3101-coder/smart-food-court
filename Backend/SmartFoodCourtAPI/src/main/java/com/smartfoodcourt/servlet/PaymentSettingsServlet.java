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
        String sql = "SELECT p.outlet_id, COALESCE(o.outlet_name, 'Central Food Court') AS outlet_label, " +
                     "p.merchant_name, p.upi_id, p.bank_name, p.account_number, p.ifsc_code, p.qr_image_url " +
                     "FROM payment_settings p " +
                     "LEFT JOIN outlets o ON p.outlet_id = o.outlet_id " +
                     "ORDER BY p.outlet_id ASC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            StringBuilder json = new StringBuilder("[");
            boolean first = true;
            while (rs.next()) {
                if (!first) json.append(",");
                first = false;
                json.append("{")
                    .append("\"outletId\":").append(rs.getInt("outlet_id")).append(",")
                    .append("\"outletLabel\":\"").append(escapeJson(rs.getString("outlet_label"))).append("\",")
                    .append("\"merchantName\":\"").append(escapeJson(rs.getString("merchant_name"))).append("\",")
                    .append("\"upiId\":\"").append(escapeJson(rs.getString("upi_id"))).append("\",")
                    .append("\"bankName\":\"").append(escapeJson(rs.getString("bank_name"))).append("\",")
                    .append("\"accountNumber\":\"").append(escapeJson(rs.getString("account_number"))).append("\",")
                    .append("\"ifscCode\":\"").append(escapeJson(rs.getString("ifsc_code"))).append("\",")
                    .append("\"qrImageUrl\":\"").append(escapeJson(rs.getString("qr_image_url"))).append("\"")
                    .append("}");
            }
            json.append("]");
            response.getWriter().print(json.toString());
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

        int outletId = extractInt(body, "\"outletId\"\\s*:\\s*(\\d+)", 0);
        String merchantName = extractString(body, "\"merchantName\"\\s*:\\s*\"([^\"]*)\"", "Smart Food Court");
        String upiId = extractString(body, "\"upiId\"\\s*:\\s*\"([^\"]*)\"", "dhanuugkwd20@oksbi");
        String bankName = extractString(body, "\"bankName\"\\s*:\\s*\"([^\"]*)\"", "State Bank of India");
        String accountNumber = extractString(body, "\"accountNumber\"\\s*:\\s*\"([^\"]*)\"", "XXXX-XXXX-6945");
        String ifscCode = extractString(body, "\"ifscCode\"\\s*:\\s*\"([^\"]*)\"", "SBIN0001892");
        String qrImageUrl = extractString(body, "\"qrImageUrl\"\\s*:\\s*\"([^\"]*)\"", "upi-scanner.jpeg");

        String sql = "INSERT INTO payment_settings (outlet_id, merchant_name, upi_id, bank_name, account_number, ifsc_code, qr_image_url) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE merchant_name=?, upi_id=?, bank_name=?, account_number=?, ifsc_code=?, qr_image_url=?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, outletId);
            ps.setString(2, merchantName);
            ps.setString(3, upiId);
            ps.setString(4, bankName);
            ps.setString(5, accountNumber);
            ps.setString(6, ifscCode);
            ps.setString(7, qrImageUrl);
            ps.setString(8, merchantName);
            ps.setString(9, upiId);
            ps.setString(10, bankName);
            ps.setString(11, accountNumber);
            ps.setString(12, ifscCode);
            ps.setString(13, qrImageUrl);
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

    private int extractInt(String json, String regex, int fallback) {
        Matcher m = Pattern.compile(regex).matcher(json);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private String escapeJson(String val) {
        if (val == null) return "";
        return val.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}