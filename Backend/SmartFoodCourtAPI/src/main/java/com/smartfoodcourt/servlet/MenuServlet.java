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

@WebServlet("/api/menu")
public class MenuServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    private void setCors(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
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
        String outletParam = request.getParameter("outletId");
        StringBuilder sql = new StringBuilder(
            "SELECT m.item_id, m.outlet_id, o.outlet_name, m.category, m.item_name, m.price, " +
            "m.stock_qty, m.low_stock_threshold, m.total_ordered " +
            "FROM menu_items m JOIN outlets o ON m.outlet_id = o.outlet_id "
        );

        boolean filterByOutlet = (outletParam != null && !outletParam.isEmpty());
        if (filterByOutlet) {
            sql.append("WHERE m.outlet_id = ? ");
        }
        sql.append("ORDER BY m.outlet_id ASC, m.total_ordered DESC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {

            if (filterByOutlet) {
                ps.setInt(1, Integer.parseInt(outletParam));
            }

            try (ResultSet rs = ps.executeQuery()) {
                StringBuilder json = new StringBuilder("[");
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    int stock = rs.getInt("stock_qty");
                    int threshold = rs.getInt("low_stock_threshold");
                    boolean isLow = stock > 0 && stock <= threshold;
                    boolean isOut = stock <= 0;

                    json.append("{")
                        .append("\"itemId\":").append(rs.getInt("item_id")).append(",")
                        .append("\"outletId\":").append(rs.getInt("outlet_id")).append(",")
                        .append("\"outletName\":\"").append(escapeJson(rs.getString("outlet_name"))).append("\",")
                        .append("\"category\":\"").append(escapeJson(rs.getString("category"))).append("\",")
                        .append("\"itemName\":\"").append(escapeJson(rs.getString("item_name"))).append("\",")
                        .append("\"price\":").append(rs.getDouble("price")).append(",")
                        .append("\"stockQty\":").append(stock).append(",")
                        .append("\"totalOrdered\":").append(rs.getInt("total_ordered")).append(",")
                        .append("\"isLowStock\":").append(isLow).append(",")
                        .append("\"isOutOfStock\":").append(isOut)
                        .append("}");
                }
                json.append("]");
                response.getWriter().print(json.toString());
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCors(response);
        String body = readBody(request);
        int itemId = extractInt(body, "\"itemId\"\\s*:\\s*(\\d+)", -1);
        int stockQty = extractInt(body, "\"stockQty\"\\s*:\\s*(\\d+)", -1);

        if (itemId <= 0 || stockQty < 0) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"success\":false,\"error\":\"Invalid itemId or stockQty\"}");
            return;
        }

        String sql = "UPDATE menu_items SET stock_qty = ? WHERE item_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, stockQty);
            ps.setInt(2, itemId);
            ps.executeUpdate();
            response.getWriter().print("{\"success\":true,\"itemId\":" + itemId + ",\"stockQty\":" + stockQty + "}");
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

    private int extractInt(String json, String regex, int fallback) {
        Matcher m = Pattern.compile(regex).matcher(json);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private String escapeJson(String val) {
        if (val == null) return "";
        return val.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}