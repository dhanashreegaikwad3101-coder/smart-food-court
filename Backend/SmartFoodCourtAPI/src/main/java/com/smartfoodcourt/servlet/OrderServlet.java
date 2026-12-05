package com.smartfoodcourt.servlet;

import com.smartfoodcourt.util.DBConnection;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.sql.*;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@WebServlet("/api/orders")
public class OrderServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    private static class CartItem {
        int itemId;
        int outletId;
        int quantity;
        BigDecimal unitPrice;
    }

    private void setCorsHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type");
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCorsHeaders(response);
        response.setStatus(HttpServletResponse.SC_OK);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCorsHeaders(response);
        String filterMasterId = request.getParameter("masterOrderId");

        String sql = "SELECT m.master_order_id, m.table_id, m.subtotal, m.platform_fee, m.total_amount, " +
                     "m.payment_method, m.payment_status, m.created_at, " +
                     "s.sub_order_id, s.outlet_id, o.outlet_name, s.outlet_subtotal, s.status, s.est_ready_mins, " +
                     "oi.quantity, oi.unit_price, mi.item_name " +
                     "FROM master_orders m " +
                     "JOIN sub_orders s ON m.master_order_id = s.master_order_id " +
                     "JOIN outlets o ON s.outlet_id = o.outlet_id " +
                     "JOIN order_items oi ON s.sub_order_id = oi.sub_order_id " +
                     "JOIN menu_items mi ON oi.item_id = mi.item_id " +
                     (filterMasterId != null && !filterMasterId.isEmpty() ? "WHERE m.master_order_id = ? " : "") +
                     "ORDER BY m.created_at DESC, s.sub_order_id ASC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            if (filterMasterId != null && !filterMasterId.isEmpty()) {
                stmt.setString(1, filterMasterId.trim());
            }

            Map<String, Map<String, Object>> masterMap = new LinkedHashMap<>();

            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    String mId = rs.getString("master_order_id");
                    Map<String, Object> masterObj = masterMap.computeIfAbsent(mId, k -> {
                        Map<String, Object> map = new LinkedHashMap<>();
                        try {
                            map.put("masterOrderId", mId);
                            map.put("tableId", rs.getInt("table_id"));
                            map.put("subtotal", rs.getBigDecimal("subtotal"));
                            map.put("platformFee", rs.getBigDecimal("platform_fee"));
                            map.put("totalAmount", rs.getBigDecimal("total_amount"));
                            map.put("paymentMethod", rs.getString("payment_method"));
                            map.put("paymentStatus", rs.getString("payment_status"));
                            map.put("createdAt", rs.getString("created_at"));
                            map.put("subOrders", new LinkedHashMap<Integer, Map<String, Object>>());
                        } catch (SQLException ignored) {}
                        return map;
                    });

                    @SuppressWarnings("unchecked")
                    Map<Integer, Map<String, Object>> subMap =
                            (Map<Integer, Map<String, Object>>) masterObj.get("subOrders");

                    int subId = rs.getInt("sub_order_id");
                    Map<String, Object> subObj = subMap.computeIfAbsent(subId, k -> {
                        Map<String, Object> sMap = new LinkedHashMap<>();
                        try {
                            sMap.put("subOrderId", subId);
                            sMap.put("outletId", rs.getInt("outlet_id"));
                            sMap.put("outletName", rs.getString("outlet_name"));
                            sMap.put("outletSubtotal", rs.getBigDecimal("outlet_subtotal"));
                            sMap.put("status", rs.getString("status"));
                            sMap.put("estReadyMins", rs.getInt("est_ready_mins"));
                            sMap.put("items", new ArrayList<String>());
                        } catch (SQLException ignored) {}
                        return sMap;
                    });

                    @SuppressWarnings("unchecked")
                    List<String> itemsList = (List<String>) subObj.get("items");
                    String itemJson = "{\"itemName\":\"" + escapeJson(rs.getString("item_name")) + "\"," +
                                      "\"quantity\":" + rs.getInt("quantity") + "," +
                                      "\"unitPrice\":" + rs.getBigDecimal("unit_price") + "}";
                    itemsList.add(itemJson);
                }
            }

            StringBuilder outJson = new StringBuilder("[");
            boolean firstMaster = true;
            for (Map<String, Object> m : masterMap.values()) {
                if (!firstMaster) outJson.append(",");
                firstMaster = false;

                outJson.append("{")
                       .append("\"masterOrderId\":\"").append(escapeJson((String) m.get("masterOrderId"))).append("\",")
                       .append("\"tableId\":").append(m.get("tableId")).append(",")
                       .append("\"subtotal\":").append(m.get("subtotal")).append(",")
                       .append("\"platformFee\":").append(m.get("platformFee")).append(",")
                       .append("\"totalAmount\":").append(m.get("totalAmount")).append(",")
                       .append("\"paymentMethod\":\"").append(escapeJson((String) m.get("paymentMethod"))).append("\",")
                       .append("\"paymentStatus\":\"").append(escapeJson((String) m.get("paymentStatus"))).append("\",")
                       .append("\"createdAt\":\"").append(escapeJson((String) m.get("createdAt"))).append("\",")
                       .append("\"subOrders\":[");

                @SuppressWarnings("unchecked")
                Map<Integer, Map<String, Object>> sMap = (Map<Integer, Map<String, Object>>) m.get("subOrders");
                boolean firstSub = true;
                for (Map<String, Object> s : sMap.values()) {
                    if (!firstSub) outJson.append(",");
                    firstSub = false;

                    @SuppressWarnings("unchecked")
                    List<String> items = (List<String>) s.get("items");

                    outJson.append("{")
                           .append("\"subOrderId\":").append(s.get("subOrderId")).append(",")
                           .append("\"outletId\":").append(s.get("outletId")).append(",")
                           .append("\"outletName\":\"").append(escapeJson((String) s.get("outletName"))).append("\",")
                           .append("\"outletSubtotal\":").append(s.get("outletSubtotal")).append(",")
                           .append("\"status\":\"").append(escapeJson((String) s.get("status"))).append("\",")
                           .append("\"estReadyMins\":").append(s.get("estReadyMins")).append(",")
                           .append("\"items\":[").append(String.join(",", items)).append("]")
                           .append("}");
                }
                outJson.append("]}");
            }
            outJson.append("]");

            PrintWriter out = response.getWriter();
            out.print(outJson.toString());
            out.flush();

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            e.printStackTrace();
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCorsHeaders(response);
        String body = readBody(request);

        int tableId = extractInt(body, "\"tableId\"\\s*:\\s*(\\d+)", 1);
        String paymentMethod = extractString(body, "\"paymentMethod\"\\s*:\\s*\"([^\"]+)\"", "UPI");
        BigDecimal platformFee = new BigDecimal("10.00");

        List<CartItem> items = parseCartItems(body);
        if (items.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"error\":\"Cart items are required.\"}");
            return;
        }

        String masterOrderId = "SFC-" + (100000 + new Random().nextInt(900000));
        Connection conn = null;

        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            BigDecimal subtotal = BigDecimal.ZERO;
            Map<Integer, List<CartItem>> itemsByOutlet = new LinkedHashMap<>();

            // Fetch live price & validate stock from DB
            String itemQuery = "SELECT outlet_id, price, stock_qty FROM menu_items WHERE item_id = ? FOR UPDATE";
            try (PreparedStatement psItem = conn.prepareStatement(itemQuery)) {
                for (CartItem ci : items) {
                    psItem.setInt(1, ci.itemId);
                    try (ResultSet rs = psItem.executeQuery()) {
                        if (!rs.next()) {
                            throw new SQLException("Item ID " + ci.itemId + " not found.");
                        }
                        int stock = rs.getInt("stock_qty");
                        if (stock < ci.quantity) {
                            throw new SQLException("Insufficient stock for item ID " + ci.itemId);
                        }
                        ci.outletId = rs.getInt("outlet_id");
                        ci.unitPrice = rs.getBigDecimal("price");
                        BigDecimal lineTotal = ci.unitPrice.multiply(BigDecimal.valueOf(ci.quantity));
                        subtotal = subtotal.add(lineTotal);
                        itemsByOutlet.computeIfAbsent(ci.outletId, k -> new ArrayList<>()).add(ci);
                    }
                }
            }

            BigDecimal totalAmount = subtotal.add(platformFee);

            // 1. Insert master_orders
            String insertMaster = "INSERT INTO master_orders (master_order_id, table_id, subtotal, platform_fee, total_amount, payment_method, payment_status) " +
                                  "VALUES (?, ?, ?, ?, ?, ?, 'SUCCESS')";
            try (PreparedStatement psMaster = conn.prepareStatement(insertMaster)) {
                psMaster.setString(1, masterOrderId);
                psMaster.setInt(2, tableId);
                psMaster.setBigDecimal(3, subtotal);
                psMaster.setBigDecimal(4, platformFee);
                psMaster.setBigDecimal(5, totalAmount);
                psMaster.setString(6, paymentMethod);
                psMaster.executeUpdate();
            }

            // 2. Insert sub_orders per outlet & order_items
            String queueSql = "SELECT o.avg_prep_mins, COUNT(s.sub_order_id) AS active_cnt " +
                              "FROM outlets o LEFT JOIN sub_orders s ON o.outlet_id = s.outlet_id " +
                              "AND s.status IN ('ORDER_TAKEN', 'PREPARING') " +
                              "WHERE o.outlet_id = ? GROUP BY o.outlet_id, o.avg_prep_mins";

            String insertSub = "INSERT INTO sub_orders (master_order_id, outlet_id, outlet_subtotal, status, est_ready_mins) " +
                               "VALUES (?, ?, ?, 'ORDER_TAKEN', ?)";

            String insertOrderItem = "INSERT INTO order_items (sub_order_id, item_id, quantity, unit_price) VALUES (?, ?, ?, ?)";
            String updateStock = "UPDATE menu_items SET stock_qty = stock_qty - ?, total_ordered = total_ordered + ? WHERE item_id = ?";

            try (PreparedStatement psQueue = conn.prepareStatement(queueSql);
                 PreparedStatement psSub = conn.prepareStatement(insertSub, Statement.RETURN_GENERATED_KEYS);
                 PreparedStatement psOi = conn.prepareStatement(insertOrderItem);
                 PreparedStatement psStock = conn.prepareStatement(updateStock)) {

                for (Map.Entry<Integer, List<CartItem>> entry : itemsByOutlet.entrySet()) {
                    int outletId = entry.getKey();
                    List<CartItem> outletItems = entry.getValue();

                    BigDecimal outletSubtotal = BigDecimal.ZERO;
                    for (CartItem ci : outletItems) {
                        outletSubtotal = outletSubtotal.add(ci.unitPrice.multiply(BigDecimal.valueOf(ci.quantity)));
                    }

                    int estReadyMins = 10;
                    psQueue.setInt(1, outletId);
                    try (ResultSet rsQ = psQueue.executeQuery()) {
                        if (rsQ.next()) {
                            int avgPrep = rsQ.getInt("avg_prep_mins");
                            int activeCnt = rsQ.getInt("active_cnt");
                            estReadyMins = avgPrep + (activeCnt * avgPrep);
                        }
                    }

                    psSub.setString(1, masterOrderId);
                    psSub.setInt(2, outletId);
                    psSub.setBigDecimal(3, outletSubtotal);
                    psSub.setInt(4, estReadyMins);
                    psSub.executeUpdate();

                    int subOrderId;
                    try (ResultSet keys = psSub.getGeneratedKeys()) {
                        keys.next();
                        subOrderId = keys.getInt(1);
                    }

                    for (CartItem ci : outletItems) {
                        psOi.setInt(1, subOrderId);
                        psOi.setInt(2, ci.itemId);
                        psOi.setInt(3, ci.quantity);
                        psOi.setBigDecimal(4, ci.unitPrice);
                        psOi.addBatch();

                        psStock.setInt(1, ci.quantity);
                        psStock.setInt(2, ci.quantity);
                        psStock.setInt(3, ci.itemId);
                        psStock.addBatch();
                    }
                    psOi.executeBatch();
                    psStock.executeBatch();
                }
            }

            conn.commit();
            response.setStatus(HttpServletResponse.SC_CREATED);
            response.getWriter().print("{\"success\":true,\"masterOrderId\":\"" + masterOrderId + "\",\"totalAmount\":" + totalAmount + "}");

        } catch (Exception e) {
            if (conn != null) {
                try { conn.rollback(); } catch (SQLException ignored) {}
            }
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            e.printStackTrace();
        } finally {
            if (conn != null) {
                try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
            }
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCorsHeaders(response);
        String body = readBody(request);

        int subOrderId = extractInt(body, "\"subOrderId\"\\s*:\\s*(\\d+)", -1);
        String status = extractString(body, "\"status\"\\s*:\\s*\"([^\"]+)\"", "");

        if (subOrderId <= 0 || status.isEmpty()) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("{\"error\":\"subOrderId and status are required.\"}");
            return;
        }

        String sql = "UPDATE sub_orders SET status = ? WHERE sub_order_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, status);
            stmt.setInt(2, subOrderId);
            int updated = stmt.executeUpdate();
            response.getWriter().print("{\"success\":" + (updated > 0) + "}");
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().print("{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
        }
    }

    private String readBody(HttpServletRequest request) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private int extractInt(String json, String regex, int fallback) {
        Matcher m = Pattern.compile(regex).matcher(json);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private String extractString(String json, String regex, String fallback) {
        Matcher m = Pattern.compile(regex).matcher(json);
        return m.find() ? m.group(1) : fallback;
    }

    private List<CartItem> parseCartItems(String json) {
        List<CartItem> list = new ArrayList<>();
        Matcher itemsArray = Pattern.compile("\"items\"\\s*:\\s*\\[(.*?)\\]").matcher(json);
        if (!itemsArray.find()) return list;

        String content = itemsArray.group(1);
        Matcher objMatcher = Pattern.compile("\\{(.*?)\\}").matcher(content);
        while (objMatcher.find()) {
            String obj = objMatcher.group(1);
            int itemId = extractInt(obj, "\"itemId\"\\s*:\\s*(\\d+)", -1);
            int qty = extractInt(obj, "\"quantity\"\\s*:\\s*(\\d+)", 1);
            if (itemId > 0 && qty > 0) {
                CartItem ci = new CartItem();
                ci.itemId = itemId;
                ci.quantity = qty;
                list.add(ci);
            }
        }
        return list;
    }

    private String escapeJson(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}