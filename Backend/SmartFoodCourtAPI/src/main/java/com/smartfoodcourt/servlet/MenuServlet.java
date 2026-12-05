package com.smartfoodcourt.servlet;

import com.smartfoodcourt.util.DBConnection;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

@WebServlet("/api/menu")
public class MenuServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        String outletIdParam = request.getParameter("outletId");
        boolean filterByOutlet = (outletIdParam != null && !outletIdParam.trim().isEmpty());

        String sql = "SELECT m.item_id, m.outlet_id, o.outlet_name, m.item_name, m.category, " +
                     "m.price, m.stock_qty, m.low_stock_threshold, m.total_ordered, m.image_url " +
                     "FROM menu_items m " +
                     "JOIN outlets o ON m.outlet_id = o.outlet_id " +
                     (filterByOutlet ? "WHERE m.outlet_id = ? " : "") +
                     "ORDER BY m.outlet_id, m.category, m.item_id";

        StringBuilder json = new StringBuilder("[");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            if (filterByOutlet) {
                stmt.setInt(1, Integer.parseInt(outletIdParam.trim()));
            }

            try (ResultSet rs = stmt.executeQuery()) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) {
                        json.append(",");
                    }
                    first = false;

                    int stockQty = rs.getInt("stock_qty");
                    int lowThreshold = rs.getInt("low_stock_threshold");
                    boolean isOutOfStock = stockQty <= 0;
                    boolean isLowStock = stockQty > 0 && stockQty <= lowThreshold;

                    json.append("{")
                        .append("\"itemId\":").append(rs.getInt("item_id")).append(",")
                        .append("\"outletId\":").append(rs.getInt("outlet_id")).append(",")
                        .append("\"outletName\":\"").append(escapeJson(rs.getString("outlet_name"))).append("\",")
                        .append("\"itemName\":\"").append(escapeJson(rs.getString("item_name"))).append("\",")
                        .append("\"category\":\"").append(escapeJson(rs.getString("category"))).append("\",")
                        .append("\"price\":").append(rs.getBigDecimal("price")).append(",")
                        .append("\"stockQty\":").append(stockQty).append(",")
                        .append("\"lowStockThreshold\":").append(lowThreshold).append(",")
                        .append("\"isLowStock\":").append(isLowStock).append(",")
                        .append("\"isOutOfStock\":").append(isOutOfStock).append(",")
                        .append("\"totalOrdered\":").append(rs.getInt("total_ordered")).append(",")
                        .append("\"imageUrl\":\"").append(escapeJson(rs.getString("image_url"))).append("\"")
                        .append("}");
                }
            }
            json.append("]");

            PrintWriter out = response.getWriter();
            out.print(json.toString());
            out.flush();

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            e.printStackTrace();
        }
    }

    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
} 