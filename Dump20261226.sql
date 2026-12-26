-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: clinic
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `id` varchar(26) NOT NULL,
  `patient_id` varchar(26) NOT NULL,
  `doctor_id` varchar(26) NOT NULL,
  `schedule_id` varchar(26) NOT NULL,
  `qr_code` varchar(100) NOT NULL,
  `status` enum('BOOKED','CHECKED_IN','CANCELLED','NO_SHOW') DEFAULT 'BOOKED',
  `reason` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `qr_code` (`qr_code`),
  KEY `schedule_id` (`schedule_id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_status` (`status`),
  KEY `idx_qr` (`qr_code`),
  CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`),
  CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`),
  CONSTRAINT `appointments_ibfk_3` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES ('2a1e9eafb54d417a9ce9ce3d8e','01PATIENT0000000000000001','01DOCTOR0000000000000001','01SCHED00000000000000001','APT-B1B88852','BOOKED','Đau đầu','2026-11-21 08:17:53','2026-11-21 08:17:53'),('41f7794f56ad4f1eb6502f137b','01PATIENT0000000000000001','01DOCTOR0000000000000001','380e22a3520d49e193fdeda9b0','APT-C7277702','CHECKED_IN','Khám bệnh','2026-12-26 08:13:01','2026-12-26 08:13:17'),('64a4a28d87f144c381d476f6b2','01PATIENT0000000000000001','01DOCTOR0000000000000001','9cce9bb09b5e40cfb09b738942','APT-92664D35','CHECKED_IN','Khám bệnh','2026-12-26 07:46:15','2026-12-26 07:50:44'),('8ec2a8d22d4949e39f78b9766c','01PATIENT0000000000000001','01DOCTOR0000000000000001','1a5a77ae00d541e3a39a5d4d8a','APT-92C7CF58','BOOKED','Khám bệnh','2026-12-12 06:19:06','2026-12-12 06:19:06'),('b9465d44c96f4d488dcd9ff5dc','01PATIENT0000000000000001','01DOCTOR0000000000000001','6e1a9ba259ec4c748ef22a8395','APT-BCBD9E19','CHECKED_IN','Khám bệnh','2026-12-26 08:50:57','2026-12-26 08:51:22'),('cb12711d06cb4cf49378afb5b7','01PATIENT0000000000000001','01DOCTOR0000000000000001','7b06033358554dd3b8ec24bf11','APT-A7B2C270','BOOKED','Khám bệnh','2026-12-26 07:44:22','2026-12-26 07:44:22'),('d3c4c3b500cb453d8ea1677e1b','01PATIENT0000000000000001','01DOCTOR0000000000000001','bd2a6dedbcc54be5bfe44c6f93','APT-5F2C2160','CHECKED_IN','Khám bệnh','2026-12-26 07:17:44','2026-12-26 07:26:57'),('e3da7e54c47a4159a62dcc155b','01PATIENT0000000000000001','01DOCTOR0000000000000001','5d7e13fdf1ea42818487f3d53d','APT-B69D5061','BOOKED','Khám bệnh','2026-11-28 08:31:08','2026-11-28 08:31:08');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` varchar(26) NOT NULL,
  `user_id` varchar(26) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `entity` varchar(50) DEFAULT NULL,
  `entity_id` varchar(26) DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_entity` (`entity`,`entity_id`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clinical_notes`
--

DROP TABLE IF EXISTS `clinical_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clinical_notes` (
  `id` varchar(26) NOT NULL,
  `visit_id` varchar(26) NOT NULL,
  `symptoms` text,
  `vitals` json DEFAULT NULL,
  `diagnosis_icd10` varchar(20) DEFAULT NULL,
  `advice` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `visit_id` (`visit_id`),
  CONSTRAINT `clinical_notes_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clinical_notes`
--

LOCK TABLES `clinical_notes` WRITE;
/*!40000 ALTER TABLE `clinical_notes` DISABLE KEYS */;
/*!40000 ALTER TABLE `clinical_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors`
--

DROP TABLE IF EXISTS `doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors` (
  `id` varchar(26) NOT NULL,
  `user_id` varchar(26) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `specialty_id` varchar(26) NOT NULL,
  `room_no` varchar(20) DEFAULT NULL,
  `bio` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `idx_specialty` (`specialty_id`),
  CONSTRAINT `doctors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `doctors_ibfk_2` FOREIGN KEY (`specialty_id`) REFERENCES `specialties` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors`
--

LOCK TABLES `doctors` WRITE;
/*!40000 ALTER TABLE `doctors` DISABLE KEYS */;
INSERT INTO `doctors` VALUES ('01DOCTOR0000000000000001','01USERDOCTOR000000000001','BS. Nguyễn Văn A','01SPECNOI0000000000000001','P201',NULL,'2026-11-21 07:41:18'),('01DOCTOR0000000000000002','01USERDOCTOR000000000002','BS. Lê Thị D','01SPECNHI000000000000001','P202',NULL,'2026-11-21 07:41:18'),('2843b90ec54947ee8875511995','89c7f42fdf4e438a8edd4df581','BS. Trần Văn E','01SPECDALIEU000000000001',NULL,NULL,'2026-11-21 07:42:28');
/*!40000 ALTER TABLE `doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `drugs`
--

DROP TABLE IF EXISTS `drugs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `drugs` (
  `id` varchar(26) NOT NULL,
  `name` varchar(200) NOT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `price` decimal(12,2) DEFAULT '0.00',
  `stock` int DEFAULT '0',
  `contraindications` json DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `drugs`
--

LOCK TABLES `drugs` WRITE;
/*!40000 ALTER TABLE `drugs` DISABLE KEYS */;
INSERT INTO `drugs` VALUES ('01DRUGAMOXI00000000000001','Amoxicillin 500mg','Viên',1500.00,500,NULL,1,'2026-11-21 07:41:18'),('01DRUGIBU0000000000000001','Ibuprofen 400mg','Viên',1000.00,800,NULL,1,'2026-11-21 07:41:18'),('01DRUGOMEP000000000000001','Omeprazole 20mg','Viên',2000.00,600,NULL,1,'2026-11-21 07:41:18'),('01DRUGPARA000000000000001','Paracetamol 500mg','Viên',500.00,1000,NULL,1,'2026-11-21 07:41:18'),('01DRUGVITA000000000000001','Vitamin C 500mg','Viên',300.00,2000,NULL,1,'2026-11-21 07:41:18');
/*!40000 ALTER TABLE `drugs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `id` varchar(26) NOT NULL,
  `visit_id` varchar(26) NOT NULL,
  `type` enum('CONSULT','LAB','MEDICINE') NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` enum('CASH','CARD','TRANSFER') DEFAULT 'CASH',
  `status` enum('PENDING','PAID','CANCELLED') DEFAULT 'PENDING',
  `note` text,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_visit` (`visit_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lab_orders`
--

DROP TABLE IF EXISTS `lab_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_orders` (
  `id` varchar(26) NOT NULL,
  `visit_id` varchar(26) NOT NULL,
  `items` json NOT NULL,
  `note` text,
  `status` enum('PENDING','IN_PROGRESS','COMPLETED','CANCELLED') DEFAULT 'PENDING',
  `result` json DEFAULT NULL,
  `approved_by` varchar(26) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_visit` (`visit_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `lab_orders_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lab_orders`
--

LOCK TABLES `lab_orders` WRITE;
/*!40000 ALTER TABLE `lab_orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `lab_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients` (
  `id` varchar(26) NOT NULL,
  `user_id` varchar(26) DEFAULT NULL,
  `full_name` varchar(100) NOT NULL,
  `dob` date DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER') DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `cccd` varchar(20) DEFAULT NULL,
  `address` text,
  `allergies` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`),
  UNIQUE KEY `cccd` (`cccd`),
  KEY `user_id` (`user_id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_cccd` (`cccd`),
  CONSTRAINT `patients_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients`
--

LOCK TABLES `patients` WRITE;
/*!40000 ALTER TABLE `patients` DISABLE KEYS */;
INSERT INTO `patients` VALUES ('01PATIENT0000000000000001','01USERPATIENT000000000001','Trần Thị B',NULL,'FEMALE','0901111111',NULL,NULL,NULL,'2026-11-21 08:12:45','2026-11-21 08:12:45'),('01PATIENT0000000000000002',NULL,'Nguyễn Văn Bình',NULL,'MALE','0902222222',NULL,NULL,NULL,'2026-12-12 09:00:54','2026-12-12 09:00:54'),('01PATIENT0000000000000003',NULL,'Lê Thị Cúc',NULL,'FEMALE','0903333333',NULL,NULL,NULL,'2026-12-12 09:00:54','2026-12-12 09:00:54'),('01PATIENT0000000000000004',NULL,'Phạm Văn Dũng',NULL,'MALE','0904444444',NULL,NULL,NULL,'2026-12-12 09:00:54','2026-12-12 09:00:54');
/*!40000 ALTER TABLE `patients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescription_items`
--

DROP TABLE IF EXISTS `prescription_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prescription_items` (
  `id` varchar(26) NOT NULL,
  `prescription_id` varchar(26) NOT NULL,
  `drug_id` varchar(26) NOT NULL,
  `dosage` varchar(100) DEFAULT NULL,
  `qty` int NOT NULL,
  `days` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `drug_id` (`drug_id`),
  KEY `idx_prescription` (`prescription_id`),
  CONSTRAINT `prescription_items_ibfk_1` FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `prescription_items_ibfk_2` FOREIGN KEY (`drug_id`) REFERENCES `drugs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescription_items`
--

LOCK TABLES `prescription_items` WRITE;
/*!40000 ALTER TABLE `prescription_items` DISABLE KEYS */;
INSERT INTO `prescription_items` VALUES ('85c946d007f74ec8b4d8ab05eb','73e8e287867e4e0db75252a057','01DRUGAMOXI00000000000001','500mg x 2',10,5);
/*!40000 ALTER TABLE `prescription_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescriptions`
--

DROP TABLE IF EXISTS `prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prescriptions` (
  `id` varchar(26) NOT NULL,
  `visit_id` varchar(26) NOT NULL,
  `diagnosis_icd10` varchar(20) DEFAULT NULL,
  `advice` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_visit` (`visit_id`),
  CONSTRAINT `prescriptions_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescriptions`
--

LOCK TABLES `prescriptions` WRITE;
/*!40000 ALTER TABLE `prescriptions` DISABLE KEYS */;
INSERT INTO `prescriptions` VALUES ('73e8e287867e4e0db75252a057','fcff829d03a74a3cad60849a0e','R51','Uống nhiều nước','2026-12-26 08:21:00'),('8fb1481b378342fd9b763f2431','fcff829d03a74a3cad60849a0e','R51','Uống nhiều nước','2026-12-26 08:12:31'),('abd6ccf1ba7a4475849beab72b','fcff829d03a74a3cad60849a0e','R51','Uống nhiều nước','2026-12-26 08:12:26'),('c081a143a50f4074bf2b3375a4','fcff829d03a74a3cad60849a0e','R51','Uống nhiều nước','2026-12-26 08:18:01'),('d327eb6083c643c392b992aeeb','fcff829d03a74a3cad60849a0e','R51','Uống nhiều nước','2026-12-26 08:12:24');
/*!40000 ALTER TABLE `prescriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `queue_tickets`
--

DROP TABLE IF EXISTS `queue_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `queue_tickets` (
  `id` varchar(26) NOT NULL,
  `visit_id` varchar(26) NOT NULL,
  `type` enum('RECEPTION','DOCTOR') NOT NULL,
  `number` int NOT NULL,
  `status` enum('WAITING','CALLED','SERVING','DONE','SKIPPED') DEFAULT 'WAITING',
  `called_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_type_status` (`type`,`status`),
  KEY `idx_visit` (`visit_id`),
  CONSTRAINT `queue_tickets_ibfk_1` FOREIGN KEY (`visit_id`) REFERENCES `visits` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `queue_tickets`
--

LOCK TABLES `queue_tickets` WRITE;
/*!40000 ALTER TABLE `queue_tickets` DISABLE KEYS */;
INSERT INTO `queue_tickets` VALUES ('078811823a8a40d29ef8bac522','9eba7d5352db4f77b29cd372ae','DOCTOR',2,'DONE','2026-12-26 08:48:25','2026-12-26 08:13:17'),('1be7a06a83d34438986f2682a5','60da9509ee674f009020b8555d','DOCTOR',3,'WAITING',NULL,'2026-12-26 08:51:22'),('3bc099b87e5841578849a34807','fcff829d03a74a3cad60849a0e','DOCTOR',1,'DONE','2026-12-26 08:08:40','2026-12-26 07:50:44');
/*!40000 ALTER TABLE `queue_tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedules`
--

DROP TABLE IF EXISTS `schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedules` (
  `id` varchar(26) NOT NULL,
  `doctor_id` varchar(26) NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `is_booked` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_doctor_date` (`doctor_id`,`date`),
  KEY `idx_available` (`doctor_id`,`date`,`is_booked`),
  CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedules`
--

LOCK TABLES `schedules` WRITE;
/*!40000 ALTER TABLE `schedules` DISABLE KEYS */;
INSERT INTO `schedules` VALUES ('01SCHED00000000000000001','01DOCTOR0000000000000001','2026-11-22','08:00:00','08:30:00',1,'2026-11-21 07:41:18'),('01SCHED00000000000000002','01DOCTOR0000000000000001','2026-11-22','08:30:00','09:00:00',0,'2026-11-21 07:41:18'),('01SCHED00000000000000009','01DOCTOR0000000000000001','2026-11-22','10:00:00','10:30:00',0,'2026-11-21 07:55:41'),('1a5a77ae00d541e3a39a5d4d8a','01DOCTOR0000000000000001','2026-12-12','13:17:00','17:17:00',1,'2026-12-12 06:17:51'),('380e22a3520d49e193fdeda9b0','01DOCTOR0000000000000001','2026-12-26','15:12:00','16:12:00',1,'2026-12-26 08:12:39'),('5d7e13fdf1ea42818487f3d53d','01DOCTOR0000000000000001','2026-11-28','15:10:00','17:59:00',1,'2026-11-28 08:13:22'),('6c46ee6cff7344bd8b3162efc4','01DOCTOR0000000000000001','2026-12-12','13:18:00','15:18:00',0,'2026-12-12 06:18:45'),('6e1a9ba259ec4c748ef22a8395','01DOCTOR0000000000000001','2026-12-26','15:50:00','16:50:00',1,'2026-12-26 08:50:22'),('7b06033358554dd3b8ec24bf11','01DOCTOR0000000000000001','2026-12-26','14:44:00','16:44:00',1,'2026-12-26 07:44:07'),('9cce9bb09b5e40cfb09b738942','01DOCTOR0000000000000001','2026-12-26','14:45:00','15:45:00',1,'2026-12-26 07:45:38'),('bd2a6dedbcc54be5bfe44c6f93','01DOCTOR0000000000000001','2026-12-26','14:16:00','16:16:00',1,'2026-12-26 07:16:43'),('bdf43523de69443f95df79545e','01DOCTOR0000000000000001','2026-11-28','15:30:00','16:30:00',0,'2026-11-28 08:30:29');
/*!40000 ALTER TABLE `schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `specialties`
--

DROP TABLE IF EXISTS `specialties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `specialties` (
  `id` varchar(26) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text,
  `price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `specialties`
--

LOCK TABLES `specialties` WRITE;
/*!40000 ALTER TABLE `specialties` DISABLE KEYS */;
INSERT INTO `specialties` VALUES ('01SPECDALIEU000000000001','Da liễu','Khám da liễu',170000.00,'2026-11-21 07:41:18'),('01SPECNGOAI00000000000001','Ngoại tổng quát','Khám ngoại',200000.00,'2026-11-21 07:41:18'),('01SPECNHI000000000000001','Nhi','Khám nhi',180000.00,'2026-11-21 07:41:18'),('01SPECNOI0000000000000001','Nội tổng quát','Khám nội tổng quát',150000.00,'2026-11-21 07:41:18'),('01SPECTIM000000000000001','Tim mạch','Khám tim mạch',250000.00,'2026-11-21 07:41:18');
/*!40000 ALTER TABLE `specialties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(26) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('PATIENT','RECEPTIONIST','DOCTOR','ADMIN') NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `idx_username` (`username`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('01USERADMIN000000000001','admin','$2b$10$ltY7koHr8Uv0Uu.KRJTUbOU1V/dqp25KcnWoA3LkVndBDyYKhm2AK','ADMIN',1,'2026-11-21 07:06:22','2026-12-12 08:22:30'),('01USERDOCTOR000000000001','doctor1','$2b$10$/oPWaBe73g7OqrPRoyEbSudTNZOBWXrMFwhG87o8xOiJ1gr86Jeqy','DOCTOR',1,'2026-11-21 07:41:18','2026-11-28 08:06:17'),('01USERDOCTOR000000000002','doctor2','$2b$10$mkozbwXvfzeJNWaRzxWoMegTLX8ZADSwmwpS5rNEQYhU67CqyQ4MW','DOCTOR',1,'2026-11-21 07:41:18','2026-12-12 08:45:56'),('01USERPATIENT000000000001','patient1','$2b$10$TqR9QVUm9tzJ/.P7MlJMlO.DoRXdgaRYhqz/BMaWuLJZCSn8AwvMa','PATIENT',1,'2026-11-21 08:12:45','2026-11-21 08:15:14'),('01USERRECEP000000000001','receptionist','$2b$10$hcveXJM3UICMQo7EO4R9NOeN75N2UjT09.2GlouZvxZosfYDBud4y','RECEPTIONIST',1,'2026-12-12 08:52:39','2026-12-12 08:52:56'),('63f0f23cf30c49409bc77f5c4a','patient3','$2b$10$IpUq9LfWiZeA5hE3uHAIReapklxzAItE.XkVvM.rpj.DzKwCibn1W','PATIENT',1,'2026-12-12 09:06:00','2026-12-12 09:06:00'),('71efeb765d10400f8709027bb9','patient2','$2b$10$qorFJRhBFDCQ.FEF3ktnTOFLpWzYdH1XY/OHxSQJ89NZ/R/Je76.G','PATIENT',1,'2026-12-12 09:05:43','2026-12-12 09:05:43'),('89c7f42fdf4e438a8edd4df581','doctor3','$2b$10$x1nFGFXo.ig4.icIniQmF.rjSaoil/H7xR9Gs2WZyDRBMWRXyOfNG','DOCTOR',1,'2026-11-21 07:42:28','2026-11-21 07:42:28');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `visits`
--

DROP TABLE IF EXISTS `visits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `visits` (
  `id` varchar(26) NOT NULL,
  `appointment_id` varchar(26) DEFAULT NULL,
  `patient_id` varchar(26) NOT NULL,
  `doctor_id` varchar(26) NOT NULL,
  `status` enum('BOOKED','CHECKED_IN','WAITING_DOCTOR','IN_CONSULTATION','PENDING_LAB','COMPLETED','CANCELLED','NO_SHOW') DEFAULT 'BOOKED',
  `queue_number` int DEFAULT NULL,
  `checked_in_at` timestamp NULL DEFAULT NULL,
  `started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `appointment_id` (`appointment_id`),
  KEY `idx_patient` (`patient_id`),
  KEY `idx_doctor` (`doctor_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `visits_ibfk_1` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `visits_ibfk_2` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`),
  CONSTRAINT `visits_ibfk_3` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `visits`
--

LOCK TABLES `visits` WRITE;
/*!40000 ALTER TABLE `visits` DISABLE KEYS */;
INSERT INTO `visits` VALUES ('60da9509ee674f009020b8555d','b9465d44c96f4d488dcd9ff5dc','01PATIENT0000000000000001','01DOCTOR0000000000000001','WAITING_DOCTOR',NULL,'2026-12-26 08:51:22',NULL,NULL,'2026-12-26 08:51:22','2026-12-26 08:51:22'),('9eba7d5352db4f77b29cd372ae','41f7794f56ad4f1eb6502f137b','01PATIENT0000000000000001','01DOCTOR0000000000000001','COMPLETED',NULL,'2026-12-26 08:13:18','2026-12-26 08:48:25','2026-12-26 08:48:30','2026-12-26 08:13:17','2026-12-26 08:48:29'),('d49c7c647ec04dfeaa993cdd4f','d3c4c3b500cb453d8ea1677e1b','01PATIENT0000000000000001','01DOCTOR0000000000000001','CHECKED_IN',NULL,'2026-12-26 07:26:57',NULL,NULL,'2026-12-26 07:26:57','2026-12-26 07:26:57'),('fcff829d03a74a3cad60849a0e','64a4a28d87f144c381d476f6b2','01PATIENT0000000000000001','01DOCTOR0000000000000001','COMPLETED',NULL,'2026-12-26 07:50:44','2026-12-26 08:08:40','2026-12-26 08:42:54','2026-12-26 07:50:44','2026-12-26 08:42:54');
/*!40000 ALTER TABLE `visits` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-26 16:03:32
