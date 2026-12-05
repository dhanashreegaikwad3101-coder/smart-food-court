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

@WebServlet("/api/outlets")
public class OutletsServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        StringBuilder json = new StringBuilder("[");
        String sql = "SELECT o.outlet_id, o.outlet_name, o.cuisine_type, o.rating, o.avg_prep_mins, " +
                     "o.image_url, o.is_active, " +
                     "COUNT(CASE WHEN s.status IN ('ORDER_TAKEN', 'PREPARING') THEN 1 END) AS active_orders_count " +
                     "FROM outlets o " +
                     "LEFT JOIN sub_orders s ON o.outlet_id = s.outlet_id " +
                     "GROUP BY o.outlet_id, o.outlet_name, o.cuisine_type, o.rating, o.avg_prep_mins, o.image_url, o.is_active " +
                     "ORDER BY o.outlet_id";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {

            boolean first = true;
            while (rs.next()) {
                if (!first) {
                    json.append(",");
                }
                first = false;

                int activeOrders = rs.getInt("active_orders_count");
                int avgPrep = rs.getInt("avg_prep_mins");
                // Base prep time + queue delay from active orders
                int estimatedWaitMins = avgPrep + (activeOrders * avgPrep);

                json.append("{")
                    .append("\"outletId\":").append(rs.getInt("outlet_id")).append(",")
                    .append("\"name\":\"").append(escapeJson(rs.getString("outlet_name"))).append("\",")
                    .append("\"cuisineType\":\"").append(escapeJson(rs.getString("cuisine_type"))).append("\",")
                    .append("\"rating\":").append(rs.getDouble("rating")).append(",")
                    .append("\"avgPrepTimeMins\":").append(avgPrep).append(",")
                    .append("\"activeOrdersCount\":").append(activeOrders).append(",")
                    .append("\"estimatedWaitMins\":").append(estimatedWaitMins).append(",")
                    .append("\"imageUrl\":\"").append(escapeJson(rs.getString("image_url"))).append("\",")
                    .append("\"isActive\":").append(rs.getBoolean("is_active"))
                    .append("}");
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