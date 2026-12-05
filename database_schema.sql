-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: smart_food_court
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `dining_tables`
--

DROP TABLE IF EXISTS `dining_tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dining_tables` (
  `table_id` int NOT NULL AUTO_INCREMENT,
  `table_number` int NOT NULL,
  `qr_token` varchar(50) NOT NULL,
  `status` enum('AVAILABLE','OCCUPIED') DEFAULT 'AVAILABLE',
  PRIMARY KEY (`table_id`),
  UNIQUE KEY `table_number` (`table_number`),
  UNIQUE KEY `qr_token` (`qr_token`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dining_tables`
--

LOCK TABLES `dining_tables` WRITE;
/*!40000 ALTER TABLE `dining_tables` DISABLE KEYS */;
INSERT INTO `dining_tables` VALUES (1,1,'TBL-01','AVAILABLE'),(2,2,'TBL-02','AVAILABLE'),(3,3,'TBL-03','AVAILABLE'),(4,4,'TBL-04','AVAILABLE'),(5,5,'TBL-05','AVAILABLE'),(6,6,'TBL-06','AVAILABLE'),(7,7,'TBL-07','AVAILABLE'),(8,8,'TBL-08','AVAILABLE'),(9,9,'TBL-09','AVAILABLE'),(10,10,'TBL-10','AVAILABLE'),(11,11,'TBL-11','AVAILABLE'),(12,12,'TBL-12','AVAILABLE'),(13,13,'TBL-13','AVAILABLE'),(14,14,'TBL-14','AVAILABLE'),(15,15,'TBL-15','AVAILABLE');
/*!40000 ALTER TABLE `dining_tables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_orders`
--

DROP TABLE IF EXISTS `master_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `master_orders` (
  `master_order_id` varchar(20) NOT NULL,
  `table_id` int NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `platform_fee` decimal(10,2) DEFAULT '10.00',
  `total_amount` decimal(10,2) NOT NULL,
  `payment_method` enum('UPI','CARD','NET_BANKING') NOT NULL,
  `payment_status` enum('SUCCESS','FAILED') DEFAULT 'SUCCESS',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`master_order_id`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `master_orders_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `dining_tables` (`table_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_orders`
--

LOCK TABLES `master_orders` WRITE;
/*!40000 ALTER TABLE `master_orders` DISABLE KEYS */;
INSERT INTO `master_orders` VALUES ('SFC-523669',4,159.00,10.00,169.00,'UPI','SUCCESS','2026-12-02 16:07:22');
/*!40000 ALTER TABLE `master_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_items`
--

DROP TABLE IF EXISTS `menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_items` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `outlet_id` int NOT NULL,
  `item_name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock_qty` int NOT NULL DEFAULT '50',
  `low_stock_threshold` int NOT NULL DEFAULT '15',
  `total_ordered` int NOT NULL DEFAULT '0',
  `image_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`item_id`),
  KEY `outlet_id` (`outlet_id`),
  KEY `idx_menu_bestseller` (`total_ordered` DESC),
  CONSTRAINT `menu_items_ibfk_1` FOREIGN KEY (`outlet_id`) REFERENCES `outlets` (`outlet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_items`
--

LOCK TABLES `menu_items` WRITE;
/*!40000 ALTER TABLE `menu_items` DISABLE KEYS */;
INSERT INTO `menu_items` VALUES (1,1,'Classic Veg Burger','Burgers',149.00,45,15,112,NULL),(2,1,'Cheese Burst Veg Burger','Burgers',179.00,38,15,96,NULL),(3,1,'Crispy Chicken Burger','Burgers',189.00,40,15,134,NULL),(4,1,'Double Mutton Smash Burger','Burgers',249.00,12,15,88,NULL),(5,1,'Salted French Fries','French Fries',99.00,50,15,105,NULL),(6,1,'Peri Peri Cheese Fries','French Fries',129.00,34,15,91,NULL),(7,1,'Classic Cold Coffee','Beverages',119.00,42,15,84,NULL),(8,1,'Choco Lava Brownie','Desserts',109.00,28,15,79,NULL),(9,2,'Margherita Cheese Pizza','Pizzas',219.00,36,15,98,NULL),(10,2,'Paneer Tikka Veg Pizza','Pizzas',269.00,30,15,121,NULL),(11,2,'BBQ Chicken Tikka Pizza','Pizzas',299.00,25,15,115,NULL),(12,2,'Chicken Pepperoni Feast Pizza','Pizzas',329.00,11,15,89,NULL),(13,2,'Stuffed Cheese Garlic Bread','Garlic Breads',149.00,40,15,94,NULL),(14,2,'Spicy Chicken Garlic Bread','Garlic Breads',169.00,29,15,76,NULL),(15,2,'Crispy Mexican Veg Taco','Tacos',139.00,32,15,68,NULL),(16,2,'Grilled Chipotle Chicken Taco','Tacos',159.00,27,15,82,NULL),(17,2,'Peach Iced Tea','Beverages',99.00,45,15,71,NULL),(18,2,'Tiramisu Cup Dessert','Desserts',139.00,22,15,64,NULL),(19,3,'Veg Hakka Noodles','Chinese',159.00,42,15,108,NULL),(20,3,'Chicken Schezwan Noodles','Chinese',189.00,35,15,119,NULL),(21,3,'Veg Manchurian Gravy','Chinese',169.00,30,15,87,NULL),(22,3,'Chilli Chicken Dry','Chinese',219.00,14,15,126,NULL),(23,3,'Steamed Veg Momos (8 pcs)','Chinese',129.00,48,15,102,NULL),(24,3,'Pan-Fried Chicken Momos (8 pcs)','Chinese',159.00,33,15,95,NULL),(25,4,'Belgian Chocolate Ice Cream','Ice Cream',119.00,40,15,93,NULL),(26,4,'Roasted Almond Crunch Scoop','Ice Cream',129.00,34,15,78,NULL),(27,4,'Hot Chocolate Fudge Sundae','Ice Cream',169.00,13,15,110,NULL),(28,4,'Nutella Belgian Waffle','Desserts',179.00,26,15,86,NULL),(29,5,'Paneer Tikka Kathi Roll','Rolls',139.00,44,15,104,NULL),(30,5,'Aloo Achari Veg Roll','Rolls',109.00,50,15,77,NULL),(31,5,'Double Egg Chicken Roll','Rolls',169.00,36,15,129,NULL),(32,5,'Spicy Chicken Seekh Roll','Rolls',189.00,10,15,92,NULL),(33,5,'Masala Chaas / Mint Lemonade','Beverages',79.00,48,15,81,NULL),(34,6,'Hazelnut Cold Coffee','Beverages',139.00,45,15,114,NULL),(35,6,'Virgin Mint Mojito','Beverages',119.00,40,15,88,NULL),(36,6,'Oreo Thick Shake','Beverages',159.00,32,15,97,NULL);
/*!40000 ALTER TABLE `menu_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_logs`
--

DROP TABLE IF EXISTS `notification_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_logs` (
  `notif_id` int NOT NULL AUTO_INCREMENT,
  `master_order_id` varchar(20) NOT NULL,
  `outlet_name` varchar(100) NOT NULL,
  `message` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notif_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_logs`
--

LOCK TABLES `notification_logs` WRITE;
/*!40000 ALTER TABLE `notification_logs` DISABLE KEYS */;
INSERT INTO `notification_logs` VALUES (1,'SFC-523669','Burger Hub','Your order from Burger Hub is now: PREPARING','2026-12-02 16:07:58'),(2,'SFC-523669','Burger Hub','Your order from Burger Hub is now: COMPLETED','2026-12-02 16:08:03');
/*!40000 ALTER TABLE `notification_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `order_item_id` int NOT NULL AUTO_INCREMENT,
  `sub_order_id` int NOT NULL,
  `item_id` int NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `sub_order_id` (`sub_order_id`),
  KEY `item_id` (`item_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`sub_order_id`) REFERENCES `sub_orders` (`sub_order_id`),
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`item_id`) REFERENCES `menu_items` (`item_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,5,1,159.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_after_order_item_insert` AFTER INSERT ON `order_items` FOR EACH ROW BEGIN
    UPDATE menu_items
    SET stock_qty = GREATEST(0, stock_qty - NEW.quantity),
        total_ordered = total_ordered + NEW.quantity
    WHERE item_id = NEW.item_id;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `outlets`
--

DROP TABLE IF EXISTS `outlets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outlets` (
  `outlet_id` int NOT NULL AUTO_INCREMENT,
  `manager_id` int DEFAULT NULL,
  `outlet_name` varchar(100) NOT NULL,
  `cuisine_type` varchar(50) DEFAULT NULL,
  `rating` decimal(2,1) DEFAULT '4.5',
  `avg_prep_mins` int DEFAULT '8',
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`outlet_id`),
  UNIQUE KEY `manager_id` (`manager_id`),
  CONSTRAINT `outlets_ibfk_1` FOREIGN KEY (`manager_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outlets`
--

LOCK TABLES `outlets` WRITE;
/*!40000 ALTER TABLE `outlets` DISABLE KEYS */;
INSERT INTO `outlets` VALUES (1,1,'Burger Hub','Burgers & Fries',4.5,7,NULL,1),(2,2,'Pizza Corner','Woodfire Pizza',4.4,12,NULL,1),(3,3,'Asian Wok','Chinese & Momos',4.6,10,NULL,1),(4,4,'Cool Treats','Ice Cream & Waffles',4.3,5,NULL,1),(5,5,'Roll Express','Kathi Rolls & Wraps',4.5,6,NULL,1),(6,6,'Beverage Point','Shakes, Coffee & Mocktails',4.7,4,NULL,1);
/*!40000 ALTER TABLE `outlets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_settings`
--

DROP TABLE IF EXISTS `payment_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_settings` (
  `setting_id` int NOT NULL DEFAULT '1',
  `merchant_name` varchar(100) NOT NULL,
  `upi_id` varchar(100) NOT NULL,
  `bank_name` varchar(100) NOT NULL,
  `account_number` varchar(50) NOT NULL,
  `ifsc_code` varchar(20) NOT NULL,
  `qr_image_url` longtext,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_settings`
--

LOCK TABLES `payment_settings` WRITE;
/*!40000 ALTER TABLE `payment_settings` DISABLE KEYS */;
INSERT INTO `payment_settings` VALUES (1,'Smart Food Court Central','smartfoodcourt@okicici','ICICI Bank','123456789012','ICIC0001234','','2026-12-02 16:12:02');
/*!40000 ALTER TABLE `payment_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sub_orders`
--

DROP TABLE IF EXISTS `sub_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sub_orders` (
  `sub_order_id` int NOT NULL AUTO_INCREMENT,
  `master_order_id` varchar(20) NOT NULL,
  `outlet_id` int NOT NULL,
  `outlet_subtotal` decimal(10,2) NOT NULL,
  `status` enum('ORDER_TAKEN','PREPARING','READY_TO_COLLECT','COMPLETED') DEFAULT 'ORDER_TAKEN',
  `est_ready_mins` int DEFAULT '10',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`sub_order_id`),
  KEY `master_order_id` (`master_order_id`),
  KEY `idx_sub_order_status` (`outlet_id`,`status`),
  CONSTRAINT `sub_orders_ibfk_1` FOREIGN KEY (`master_order_id`) REFERENCES `master_orders` (`master_order_id`),
  CONSTRAINT `sub_orders_ibfk_2` FOREIGN KEY (`outlet_id`) REFERENCES `outlets` (`outlet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sub_orders`
--

LOCK TABLES `sub_orders` WRITE;
/*!40000 ALTER TABLE `sub_orders` DISABLE KEYS */;
INSERT INTO `sub_orders` VALUES (1,'SFC-523669',1,159.00,'COMPLETED',7,'2026-12-02 16:08:03');
/*!40000 ALTER TABLE `sub_orders` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_after_sub_order_update` AFTER UPDATE ON `sub_orders` FOR EACH ROW BEGIN
    DECLARE v_outlet_name VARCHAR(100);
    IF OLD.status <> NEW.status THEN
        SELECT outlet_name INTO v_outlet_name FROM outlets WHERE outlet_id = NEW.outlet_id;
        INSERT INTO notification_logs (master_order_id, outlet_name, message)
        VALUES (
            NEW.master_order_id,
            v_outlet_name,
            CONCAT('Your order from ', v_outlet_name, ' is now: ', REPLACE(NEW.status, '_', ' '))
        );
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('OUTLET_MANAGER','SUPER_ADMIN') NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Rohan Sharma','burger@foodcourt.com','pass123','OUTLET_MANAGER'),(2,'Priya Nair','pizza@foodcourt.com','pass123','OUTLET_MANAGER'),(3,'Amit Verma','asian@foodcourt.com','pass123','OUTLET_MANAGER'),(4,'Sneha Kulkarni','treats@foodcourt.com','pass123','OUTLET_MANAGER'),(5,'Kabir Mehta','rolls@foodcourt.com','pass123','OUTLET_MANAGER'),(6,'Ananya Joshi','beverages@foodcourt.com','pass123','OUTLET_MANAGER'),(7,'Mall Super Admin','admin@foodcourt.com','admin123','SUPER_ADMIN');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-05 21:46:34
