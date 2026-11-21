-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Nov 18, 2026 at 11:42 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `elestats`
--
CREATE DATABASE IF NOT EXISTS `elestats` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `elestats`;

-- --------------------------------------------------------

--
-- Table structure for table `activity_log`
--

CREATE TABLE `activity_log` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `log_name` varchar(255) DEFAULT NULL,
  `description` text NOT NULL,
  `subject_type` varchar(255) DEFAULT NULL,
  `event` varchar(255) DEFAULT NULL,
  `subject_id` bigint(20) UNSIGNED DEFAULT NULL,
  `causer_type` varchar(255) DEFAULT NULL,
  `causer_id` bigint(20) UNSIGNED DEFAULT NULL,
  `properties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`properties`)),
  `batch_uuid` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `buildings`
--

CREATE TABLE `buildings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `location_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(191) NOT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `buildings`
--

INSERT INTO `buildings` (`id`, `location_id`, `name`, `address`, `created_at`, `updated_at`) VALUES
(1, 1, 'Office Tower A', '123 Main Street, New Kingston', '2025-10-26 10:17:59', '2025-10-26 06:09:46'),
(2, 1, 'Shopping Mall B', '456 Commerce Avenue, New Kingston', '2025-10-26 10:17:59', '2025-10-26 06:09:46'),
(3, 2, 'Residential Complex C', '789 King Street, Downtown Kingston', '2025-10-26 10:17:59', '2025-10-26 06:09:46'),
(4, 3, 'Hotel Paradise', '321 Beach Road, Montego Bay', '2025-10-26 10:17:59', '2025-10-26 06:09:46'),
(5, 4, 'Medical Center', '654 Health Lane, Mandeville', '2025-10-26 10:17:59', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('elestats-cache-livewire-rate-limiter:16d36dff9abd246c67dfac3e63b993a169af77e6', 'i:3;', 1762227919),
('elestats-cache-livewire-rate-limiter:16d36dff9abd246c67dfac3e63b993a169af77e6:timer', 'i:1762227919;', 1762227919);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customer_buildings`
--

CREATE TABLE `customer_buildings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `building_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customer_buildings`
--

INSERT INTO `customer_buildings` (`id`, `user_id`, `building_id`, `created_at`, `updated_at`) VALUES
(1, 1, 1, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 1, 2, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(3, 2, 3, '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `documents`
--

CREATE TABLE `documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `document_type_id` bigint(20) UNSIGNED NOT NULL,
  `file_path` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `events`
--

CREATE TABLE `events` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `event_type_id` bigint(20) UNSIGNED NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `faults`
--

CREATE TABLE `faults` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `reported_by_id` bigint(20) UNSIGNED NOT NULL,
  `building_id` bigint(20) UNSIGNED NOT NULL,
  `machine_id` bigint(20) UNSIGNED NOT NULL,
  `fault_type_id` bigint(20) UNSIGNED NOT NULL,
  `date` date NOT NULL,
  `status` enum('open','closed') NOT NULL DEFAULT 'open',
  `description` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `faults`
--

INSERT INTO `faults` (`id`, `reported_by_id`, `building_id`, `machine_id`, `fault_type_id`, `date`, `status`, `description`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 3, 4, '2025-10-25', 'open', 'Door not closing properly', '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 2, 3, 4, 2, '2025-10-24', 'closed', 'Intermittent power failure', '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE `feedback` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `service_order_id` bigint(20) UNSIGNED NOT NULL,
  `rating` tinyint(4) NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `feedback`
--

INSERT INTO `feedback` (`id`, `service_order_id`, `rating`, `comment`, `created_at`, `updated_at`) VALUES
(1, 1, 5, 'Excellent service, technician was very professional', '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `images`
--

CREATE TABLE `images` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `imageable_type` varchar(191) DEFAULT NULL,
  `imageable_id` bigint(20) UNSIGNED DEFAULT NULL,
  `image_path` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `images`
--

INSERT INTO `images` (`id`, `imageable_type`, `imageable_id`, `image_path`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\Fault', 1, 'uploads/faults/door_issue_1.jpg', '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 'App\\Models\\Fault', 1, 'uploads/faults/door_issue_2.jpg', '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `supplier_id` bigint(20) UNSIGNED DEFAULT NULL,
  `part_name` varchar(191) NOT NULL,
  `part_number` varchar(191) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `quantity_on_hand` int(11) NOT NULL DEFAULT 0,
  `reorder_level` int(11) NOT NULL DEFAULT 5,
  `unit_cost` decimal(10,2) DEFAULT NULL,
  `sales_price` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `inventory`
--

INSERT INTO `inventory` (`id`, `supplier_id`, `part_name`, `part_number`, `description`, `quantity_on_hand`, `reorder_level`, `unit_cost`, `sales_price`, `created_at`, `updated_at`) VALUES
(1, 1, 'Door Roller', 'DR-001', 'Standard elevator door roller', 50, 10, 25.50, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 1, 'Button Panel', 'BP-002', 'Elevator button panel', 15, 5, 120.00, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(3, 2, 'Safety Light', 'SL-003', 'Emergency safety light', 30, 8, 45.75, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(4, 1, 'Main Drive Gear', 'DG-OTIS-1000', 'High-strength steel gear for main drive system. Fits Gen2 models.', 4, 5, 850.00, 1250.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(5, 2, 'Button Panel - 10 Floor', 'BP-SCH-10F', 'Complete car operating panel with 10 floor buttons and alarm.', 12, 10, 320.50, 485.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(6, 3, 'LED Safety Light', 'SL-TT-LED01', 'Energy-efficient LED light for elevator car interior.', 50, 20, 15.75, 28.50, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(7, 1, 'Door Roller Assembly', 'DR-OTIS-ASSY', 'Complete roller assembly for top and bottom of car door.', 25, 15, 45.00, 75.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(8, 2, 'Hydraulic Oil - 5 Gallon', 'HO-SCH-5G', 'Premium grade hydraulic fluid for modern elevator systems.', 8, 10, 120.00, 180.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(9, 3, 'Controller Board V3', 'CB-TT-V3', 'Microprocessor-based controller board for traction elevators.', 2, 2, 1500.00, 2200.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(10, 1, 'Brake Lining Set', 'BL-OTIS-SET', 'Set of brake linings for main motor brake.', 30, 25, 95.00, 145.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(11, 2, 'Emergency Stop Switch', 'ES-SCH-RED', 'Red mushroom-head emergency stop switch.', 40, 30, 22.00, 40.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(12, 3, 'Infrared Door Sensor', 'IR-TT-DOOR', 'Non-contact infrared sensor for automatic door reopening.', 18, 15, 55.00, 85.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(13, 1, 'Travel Cable - 50ft', 'TC-OTIS-50', 'Multi-core traveling cable for 10-story elevator run.', 6, 5, 450.00, 650.00, '2025-10-27 20:02:31', '2025-10-27 20:02:31'),
(14, 1, 'Control Panel PCB', 'CP-OTIS-301', 'Main control circuit board for Gen2 elevators.', 3, 5, 450.00, 650.00, '2025-10-27 23:51:50', '2025-10-27 23:51:50'),
(15, 2, 'Emergency Light Battery', 'BAT-TT-12V', '12V backup battery for emergency lights.', 20, 10, 18.50, 28.00, '2025-10-27 23:51:50', '2025-10-27 23:51:50'),
(16, 3, 'Cable Gland Kit', 'CGK-SCH-4', 'Waterproofing gland for traveling cables.', 50, 20, 12.00, 22.50, '2025-10-27 23:51:50', '2025-10-27 23:51:50'),
(17, 1, 'Motor Brake Shoe', 'BS-MIT-001', 'Brake shoe for Mitsubishi traction motors.', 8, 5, 95.00, 145.00, '2025-10-27 23:51:50', '2025-10-27 23:51:50'),
(18, 2, 'Oil Filter', 'OF-KONE-5W', '5W oil filter for hydraulic systems.', 100, 25, 8.25, 15.00, '2025-10-27 23:51:50', '2025-10-27 23:51:50');

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `quote_id` bigint(20) UNSIGNED DEFAULT NULL,
  `invoice_status_id` bigint(20) UNSIGNED NOT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `due_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `quote_id`, `invoice_status_id`, `total_amount`, `due_date`, `created_at`, `updated_at`) VALUES
(6, 1, 1, 485.00, '2025-11-11', '2025-10-28 00:05:06', '2025-10-28 00:05:06'),
(7, 2, 2, 2200.00, '2025-11-11', '2025-10-28 00:05:06', '2025-10-28 00:05:06'),
(8, 3, 3, 3500.00, '2025-11-11', '2025-10-28 00:05:06', '2025-10-28 00:05:06'),
(9, 4, 4, 1850.00, '2025-11-11', '2025-10-28 00:05:06', '2025-10-28 00:05:06'),
(10, 5, 5, 950.00, '2025-11-26', '2025-10-28 00:05:06', '2025-10-28 00:05:06');

-- --------------------------------------------------------

--
-- Table structure for table `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `invoice_id` bigint(20) UNSIGNED NOT NULL,
  `description` varchar(191) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `locations`
--

CREATE TABLE `locations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `locations`
--

INSERT INTO `locations` (`id`, `name`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'New Kingston', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(2, 'Downtown Kingston', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(3, 'Montego Bay', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(4, 'Mandeville', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(5, 'Ocho Rios', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(6, 'North Region', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(7, 'South Region', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(8, 'East Region', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL),
(9, 'West Region', '2025-10-26 10:17:59', '2025-10-26 06:09:46', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `machine_numbers`
--

CREATE TABLE `machine_numbers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `building_id` bigint(20) UNSIGNED NOT NULL,
  `machine_model_id` bigint(20) UNSIGNED NOT NULL,
  `machine_no` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `machine_numbers`
--

INSERT INTO `machine_numbers` (`id`, `building_id`, `machine_model_id`, `machine_no`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'OTIS-AXIS-001', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(2, 2, 2, 'SCHIN-PRIME-101', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(3, 3, 3, 'KONE-ENERGY-301', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(4, 4, 4, 'MITS-NEO-101', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(5, 5, 5, 'TK-ADVANTAGE-001', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(6, 1, 1, 'HYUNDAI-ULTRA-1', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(7, 2, 2, 'OTIS-X200', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(8, 3, 3, 'SCHIN-SUPER-202', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(9, 4, 4, 'KONE-PRIME-402', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(10, 5, 5, 'MITS-STAR-503', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(11, 1, 1, 'TK-ELITE-007', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(12, 2, 2, 'HYUNDAI-NOVA-8', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(13, 3, 3, 'OTIS-ZENITH-003', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(14, 4, 4, 'SCHIN-TECH-304', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(15, 5, 5, 'KONE-VISTA-505', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(16, 1, 1, 'MITS-PULSE-606', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(17, 2, 2, 'TK-ICON-009', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(18, 3, 3, 'HYUNDAI-OPTIC-10', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(19, 4, 4, 'OTIS-NEO-005', '2025-10-27 21:51:59', '2025-10-27 21:51:59'),
(20, 5, 5, 'SCHIN-VORTEX-606', '2025-10-27 21:51:59', '2025-10-27 21:51:59');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_10_14_202450_add_filament_columns_to_users_table', 1),
(5, '2025_10_14_202540_add_filament_features_to_existing_tables', 1),
(6, '2025_10_15_023837_create_audits_table', 1),
(7, '2025_10_15_024004_create_security_logs_table', 1),
(8, '2025_10_15_030345_add_security_permissions', 1),
(9, '2025_10_15_234146_create_admins_table', 1),
(10, '2025_10_26_034653_add_deleted_at_to_security_logs_table', 1),
(11, '2025_10_14_204016_create_permission_tables', 2),
(12, '2026_01_04_063609_create_activity_log_table', 33),
(13, '2026_01_04_063609_create_buildings_table', 33),
(14, '2026_01_04_063609_create_cache_table', 33),
(15, '2026_01_04_063609_create_cache_locks_table', 33),
(16, '2026_01_04_063609_create_customer_buildings_table', 33),
(17, '2026_01_04_063609_create_documents_table', 33),
(18, '2026_01_04_063609_create_events_table', 33),
(19, '2026_01_04_063609_create_failed_jobs_table', 33),
(20, '2026_01_04_063609_create_faults_table', 33),
(21, '2026_01_04_063609_create_feedback_table', 33),
(22, '2026_01_04_063609_create_images_table', 33),
(23, '2026_01_04_063609_create_inventory_table', 33),
(24, '2026_01_04_063609_create_invoice_items_table', 33),
(25, '2026_01_04_063609_create_invoices_table', 33),
(26, '2026_01_04_063609_create_job_batches_table', 33),
(27, '2026_01_04_063609_create_jobs_table', 33),
(28, '2026_01_04_063609_create_locations_table', 33),
(29, '2026_01_04_063609_create_machine_numbers_table', 33),
(30, '2026_01_04_063609_create_model_has_roles_table', 33),
(31, '2026_01_04_063609_create_notifications_table', 33),
(32, '2026_01_04_063609_create_pending_parts_table', 33),
(33, '2026_01_04_063609_create_permissions_table', 33),
(34, '2026_01_04_063609_create_quote_items_table', 33),
(35, '2026_01_04_063609_create_quotes_table', 33),
(36, '2026_01_04_063609_create_role_has_permissions_table', 33),
(37, '2026_01_04_063609_create_roles_table', 33),
(38, '2026_01_04_063609_create_service_numbers_table', 33),
(39, '2026_01_04_063609_create_service_orders_table', 33),
(40, '2026_01_04_063609_create_sessions_table', 33),
(41, '2026_01_04_063609_create_suppliers_table', 33),
(42, '2026_01_04_063609_create_tools_table', 33),
(43, '2026_01_04_063609_create_users_table', 33),
(44, '2026_01_04_064215_create_activity_log_table', 34),
(45, '2026_01_04_064215_create_buildings_table', 34),
(46, '2026_01_04_064215_create_cache_table', 34),
(47, '2026_01_04_064215_create_cache_locks_table', 34),
(48, '2026_01_04_064215_create_customer_buildings_table', 34),
(49, '2026_01_04_064215_create_documents_table', 34),
(50, '2026_01_04_064215_create_events_table', 34),
(51, '2026_01_04_064215_create_failed_jobs_table', 34),
(52, '2026_01_04_064215_create_faults_table', 34),
(53, '2026_01_04_064215_create_feedback_table', 34),
(54, '2026_01_04_064215_create_images_table', 34),
(55, '2026_01_04_064215_create_inventory_table', 34),
(56, '2026_01_04_064215_create_invoice_items_table', 34),
(57, '2026_01_04_064215_create_invoices_table', 34),
(58, '2026_01_04_064215_create_job_batches_table', 34),
(59, '2026_01_04_064215_create_jobs_table', 34),
(60, '2026_01_04_064215_create_locations_table', 34),
(61, '2026_01_04_064215_create_machine_numbers_table', 34),
(62, '2026_01_04_064215_create_model_has_permissions_table', 34),
(63, '2026_01_04_064215_create_model_has_roles_table', 34),
(64, '2026_01_04_064215_create_notifications_table', 34),
(65, '2026_01_04_064215_create_pending_parts_table', 34),
(66, '2026_01_04_064215_create_permissions_table', 34),
(67, '2026_01_04_064215_create_quote_items_table', 34),
(68, '2026_01_04_064215_create_quotes_table', 34),
(69, '2026_01_04_064215_create_role_has_permissions_table', 34),
(70, '2026_01_04_064215_create_roles_table', 34),
(71, '2026_01_04_064215_create_service_numbers_table', 34),
(72, '2026_01_04_064215_create_service_orders_table', 34),
(73, '2026_01_04_064215_create_sessions_table', 34),
(74, '2026_01_04_064215_create_suppliers_table', 34),
(75, '2026_01_04_064215_create_tools_table', 34),
(76, '2026_01_04_064215_create_users_table', 34);

-- --------------------------------------------------------

--
-- Table structure for table `model_has_permissions`
--

CREATE TABLE `model_has_permissions` (
  `permission_id` int(10) UNSIGNED NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `model_has_roles`
--

CREATE TABLE `model_has_roles` (
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `model_has_roles`
--

INSERT INTO `model_has_roles` (`role_id`, `model_type`, `model_id`) VALUES
(1, 'App\\Models\\Admin', 1),
(5, 'App\\Models\\User', 1);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `notification_type_id` bigint(20) UNSIGNED NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pending_parts`
--

CREATE TABLE `pending_parts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `machine_id` bigint(20) UNSIGNED NOT NULL,
  `inventory_id` bigint(20) UNSIGNED NOT NULL,
  `status_id` bigint(20) UNSIGNED NOT NULL,
  `date_identified` date NOT NULL,
  `date_ordered` date DEFAULT NULL,
  `date_received` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pending_parts`
--

INSERT INTO `pending_parts` (`id`, `machine_id`, `inventory_id`, `status_id`, `date_identified`, `date_ordered`, `date_received`, `created_at`, `updated_at`) VALUES
(6, 1, 1, 1, '2025-10-26', NULL, NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(7, 2, 2, 2, '2025-10-22', '2025-10-24', NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(8, 3, 3, 3, '2025-10-17', '2025-10-20', NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(9, 4, 4, 4, '2025-10-15', '2025-10-19', NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(10, 5, 5, 5, '2025-10-12', '2025-10-20', '2025-10-25', '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(11, 6, 9, 6, '2025-10-07', '2025-10-12', '2025-10-26', '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(12, 7, 13, 7, '2025-10-23', '2025-10-25', NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(13, 8, 7, 8, '2025-10-24', NULL, NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(14, 9, 11, 10, '2025-10-21', NULL, NULL, '2025-10-27 22:06:19', '2025-10-27 22:06:19'),
(15, 10, 8, 9, '2025-10-19', '2025-10-22', '2025-10-26', '2025-10-27 22:06:19', '2025-10-27 22:06:19');

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'manage-users', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(2, 'manage-roles-permissions', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(3, 'manage-service-orders', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(4, 'manage-faults', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(5, 'manage-inventory', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(6, 'manage-invoicing', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(7, 'view-customer-portal', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(8, 'access-admin-panel', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(9, 'view-audit-logs', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(10, 'view-security-logs', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(11, 'manage-2fa', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(12, 'manage-security-settings', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(13, 'view_any_customer_service_order', 'web', '2025-11-04 07:11:47', '2025-11-04 07:11:47'),
(14, 'view_customer_service_order', 'web', '2025-11-04 07:11:47', '2025-11-04 07:11:47');

-- --------------------------------------------------------

--
-- Table structure for table `quotes`
--

CREATE TABLE `quotes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `building_id` bigint(20) UNSIGNED NOT NULL,
  `customer_name` varchar(191) NOT NULL,
  `quote_status_id` bigint(20) UNSIGNED NOT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `valid_until` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quotes`
--

INSERT INTO `quotes` (`id`, `user_id`, `building_id`, `customer_name`, `quote_status_id`, `total_amount`, `valid_until`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'John Customer', 1, 1250.00, '2025-11-26', '2025-10-27 23:51:33', '2025-10-27 23:51:33'),
(2, 1, 2, 'John Customer', 3, 485.00, '2025-11-26', '2025-10-27 23:51:33', '2025-10-28 06:39:29'),
(3, 2, 3, 'Jane Customer', 3, 2200.00, '2025-11-26', '2025-10-27 23:51:33', '2025-10-27 23:51:33'),
(4, 1, 4, 'John Customer', 4, 3500.00, '2025-11-26', '2025-10-27 23:51:33', '2025-10-27 23:51:33'),
(5, 2, 5, 'Jane Customer', 5, 1850.00, '2025-11-26', '2025-10-27 23:51:33', '2025-10-27 23:51:33');

-- --------------------------------------------------------

--
-- Table structure for table `quote_items`
--

CREATE TABLE `quote_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `quote_id` bigint(20) UNSIGNED NOT NULL,
  `description` varchar(191) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'Super-admin', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(2, 'Technician', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(3, 'Customer', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(4, 'System-admin', 'admin', '2025-10-26 06:01:28', '2025-10-26 06:09:46'),
(5, 'customer', 'web', '2025-11-04 07:54:05', '2025-11-04 07:54:05');

-- --------------------------------------------------------

--
-- Table structure for table `role_has_permissions`
--

CREATE TABLE `role_has_permissions` (
  `permission_id` bigint(20) UNSIGNED NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_has_permissions`
--

INSERT INTO `role_has_permissions` (`permission_id`, `role_id`) VALUES
(1, 1),
(1, 4),
(2, 1),
(2, 4),
(3, 1),
(3, 2),
(3, 4),
(4, 1),
(4, 2),
(4, 4),
(5, 1),
(5, 2),
(5, 4),
(6, 1),
(6, 4),
(7, 1),
(7, 3),
(7, 4),
(8, 1),
(8, 2),
(8, 4);

-- --------------------------------------------------------

--
-- Table structure for table `service_numbers`
--

CREATE TABLE `service_numbers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `service_no` varchar(191) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_orders`
--

CREATE TABLE `service_orders` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_no` int(10) UNSIGNED NOT NULL,
  `assigned_to_id` bigint(20) UNSIGNED DEFAULT NULL,
  `building_id` bigint(20) UNSIGNED NOT NULL,
  `machine_id` bigint(20) UNSIGNED NOT NULL,
  `service_type_id` bigint(20) UNSIGNED NOT NULL,
  `status_id` bigint(20) UNSIGNED NOT NULL,
  `date` date NOT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `work_description` text NOT NULL,
  `technician_notes` text DEFAULT NULL,
  `customer_signature_path` varchar(191) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `service_orders`
--

INSERT INTO `service_orders` (`id`, `order_no`, `assigned_to_id`, `building_id`, `machine_id`, `service_type_id`, `status_id`, `date`, `start_time`, `end_time`, `work_description`, `technician_notes`, `customer_signature_path`, `created_at`, `updated_at`) VALUES
(1, 1001, NULL, 1, 1, 1, 1, '2025-10-26', NULL, NULL, 'Monthly maintenance check', NULL, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 1002, NULL, 2, 3, 2, 1, '2025-10-26', NULL, NULL, 'Emergency repair - door not closing properly', NULL, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(3, 1003, NULL, 3, 4, 3, 1, '2025-11-02', NULL, NULL, 'Annual safety inspection', NULL, NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('cBBkdbYstYNcuBNO93H7XWLFF7cboucqgdiw3dHC', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36', 'YTo2OntzOjY6Il90b2tlbiI7czo0MDoiWFR1ZEF3eUM0aFY3S2xLQ085WUxCSGRkRXduVU1iNHltcldQMUY2QSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzY6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9jdXN0b21lci9sb2dpbiI7czo1OiJyb3V0ZSI7czoyODoiZmlsYW1lbnQuY3VzdG9tZXIuYXV0aC5sb2dpbiI7fXM6MzoidXJsIjthOjE6e3M6ODoiaW50ZW5kZWQiO3M6MzA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9jdXN0b21lciI7fXM6NTI6ImxvZ2luX2FkbWluXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTtzOjE5OiJwYXNzd29yZF9oYXNoX2FkbWluIjtzOjYwOiIkMnkkMTIkUy5UOUgwWFlpY1ZLYWRyb1N5Y1dKZXBLNHhEOHg2UjJJYThtS2xkWjFORVZBclU3NkNsZW0iO30=', 1762227865),
('IhN0DWfjzXrAayvbsjQyTZ71PDRGQiDmAeHmA6yu', NULL, NULL, '', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZWtBZGg1TExWeDA4Q1Y2c1NIYUR2UmkxbFZoOGhqdERjRFJaUXExbSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6ODoiaHR0cDovLzoiO3M6NToicm91dGUiO047fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1790440483),
('nLWZEKt27NUIcYibdUgfLENpoKFNyjvtMx6v0DHv', NULL, NULL, '', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiYmRCY01tTkN2ZURRdG1UMEFYaXlIdGx0QWFhSk5LaEY3OUV2R3YxWSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6ODoiaHR0cDovLzoiO3M6NToicm91dGUiO047fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1790439113),
('RQ85LX871lv2MlmiB5KeLAflu159fOHujFgGRbeP', NULL, '::1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.139.1 Chrome/150.0.7871.250 Electron/43.6.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZlJtU3hGSlBPSDdYTzViOHBmM0pmU3M0bFRPbzBWVVZrbGNPOXJQSSI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzM6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hZG1pbi9sb2dpbiI7czo1OiJyb3V0ZSI7czoyNToiZmlsYW1lbnQuYWRtaW4uYXV0aC5sb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1790441003),
('U9cBWv4n5s2TrNnAh6qPAQogZIkdZA2yksj2Ivop', NULL, '::1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiY2FTVm1FSThvZkN0TWRqUUNpY2pmUWhGd0R4RnZjOXdmaWt2dXVuayI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzM6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hZG1pbi9sb2dpbiI7czo1OiJyb3V0ZSI7czoyNToiZmlsYW1lbnQuYWRtaW4uYXV0aC5sb2dpbiI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1790441429);

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(191) NOT NULL,
  `contact_person` varchar(191) DEFAULT NULL,
  `email` varchar(191) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `contact_person`, `email`, `phone`, `created_at`, `updated_at`) VALUES
(1, 'Elevator Parts Inc.', 'John Smith', 'john@elevatorparts.com', '+1-555-123-4567', '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(2, 'Safety Supplies Co.', 'Jane Doe', 'jane@safetysupplies.com', '+1-555-987-6543', '2025-10-26 06:09:46', '2025-10-26 06:09:46'),
(3, 'Tech Tools Ltd.', 'Bob Johnson', 'bob@techtools.com', '+1-555-456-7890', '2025-10-26 06:09:46', '2025-10-26 06:09:46');

-- --------------------------------------------------------

--
-- Table structure for table `tools`
--

CREATE TABLE `tools` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `building_id` bigint(20) UNSIGNED DEFAULT NULL,
  `tool_type_id` bigint(20) UNSIGNED NOT NULL,
  `assigned_to` varchar(191) NOT NULL,
  `assigned_date` date NOT NULL,
  `return_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'John Customer', 'john@example.com', NULL, '$2y$10$LDald5jw4nHJghZKJDEcweDJr2eT8WA6YuwVpZhqX/Z7QubMtd7aS', NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46', NULL),
(2, 'Jane Customer', 'jane@example.com', NULL, '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL, '2025-10-26 06:09:46', '2025-10-26 06:09:46', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_log`
--
ALTER TABLE `activity_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `activity_log_subject_type_subject_id_index` (`subject_type`,`subject_id`),
  ADD KEY `activity_log_causer_type_causer_id_index` (`causer_type`,`causer_id`);

--
-- Indexes for table `buildings`
--
ALTER TABLE `buildings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `buildings_location_id_foreign` (`location_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Indexes for table `customer_buildings`
--
ALTER TABLE `customer_buildings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `customer_buildings_user_id_foreign` (`user_id`),
  ADD KEY `customer_buildings_building_id_foreign` (`building_id`);

--
-- Indexes for table `documents`
--
ALTER TABLE `documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `documents_document_type_id_foreign` (`document_type_id`);

--
-- Indexes for table `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `events_user_id_foreign` (`user_id`),
  ADD KEY `events_event_type_id_foreign` (`event_type_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `faults`
--
ALTER TABLE `faults`
  ADD PRIMARY KEY (`id`),
  ADD KEY `faults_reported_by_id_foreign` (`reported_by_id`),
  ADD KEY `faults_building_id_foreign` (`building_id`),
  ADD KEY `faults_machine_id_foreign` (`machine_id`),
  ADD KEY `faults_fault_type_id_foreign` (`fault_type_id`);

--
-- Indexes for table `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`id`),
  ADD KEY `feedback_service_order_id_foreign` (`service_order_id`);

--
-- Indexes for table `images`
--
ALTER TABLE `images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `images_imageable_type_imageable_id_index` (`imageable_type`,`imageable_id`);

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`id`),
  ADD KEY `inventory_supplier_id_foreign` (`supplier_id`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoices_invoice_status_id_foreign` (`invoice_status_id`);

--
-- Indexes for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoice_items_invoice_id_foreign` (`invoice_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `machine_numbers`
--
ALTER TABLE `machine_numbers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `machine_numbers_building_id_foreign` (`building_id`),
  ADD KEY `machine_numbers_machine_model_id_foreign` (`machine_model_id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `model_has_permissions`
--
ALTER TABLE `model_has_permissions`
  ADD PRIMARY KEY (`permission_id`,`model_id`,`model_type`);

--
-- Indexes for table `model_has_roles`
--
ALTER TABLE `model_has_roles`
  ADD PRIMARY KEY (`role_id`,`model_id`,`model_type`),
  ADD KEY `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_user_id_foreign` (`user_id`),
  ADD KEY `notifications_notification_type_id_foreign` (`notification_type_id`);

--
-- Indexes for table `pending_parts`
--
ALTER TABLE `pending_parts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pending_parts_machine_id_foreign` (`machine_id`),
  ADD KEY `pending_parts_inventory_id_foreign` (`inventory_id`),
  ADD KEY `pending_parts_status_id_foreign` (`status_id`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`);

--
-- Indexes for table `quotes`
--
ALTER TABLE `quotes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quotes_user_id_foreign` (`user_id`),
  ADD KEY `quotes_building_id_foreign` (`building_id`),
  ADD KEY `quotes_quote_status_id_foreign` (`quote_status_id`);

--
-- Indexes for table `quote_items`
--
ALTER TABLE `quote_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quote_items_quote_id_foreign` (`quote_id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`);

--
-- Indexes for table `role_has_permissions`
--
ALTER TABLE `role_has_permissions`
  ADD PRIMARY KEY (`permission_id`,`role_id`),
  ADD KEY `role_has_permissions_role_id_foreign` (`role_id`);

--
-- Indexes for table `service_numbers`
--
ALTER TABLE `service_numbers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `service_orders`
--
ALTER TABLE `service_orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `service_orders_assigned_to_id_foreign` (`assigned_to_id`),
  ADD KEY `service_orders_building_id_foreign` (`building_id`),
  ADD KEY `service_orders_machine_id_foreign` (`machine_id`),
  ADD KEY `service_orders_service_type_id_foreign` (`service_type_id`),
  ADD KEY `service_orders_status_id_foreign` (`status_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `tools`
--
ALTER TABLE `tools`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tools_user_id_foreign` (`user_id`),
  ADD KEY `tools_building_id_foreign` (`building_id`),
  ADD KEY `tools_tool_type_id_foreign` (`tool_type_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_log`
--
ALTER TABLE `activity_log`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `buildings`
--
ALTER TABLE `buildings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `customer_buildings`
--
ALTER TABLE `customer_buildings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `documents`
--
ALTER TABLE `documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `events`
--
ALTER TABLE `events`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `faults`
--
ALTER TABLE `faults`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `feedback`
--
ALTER TABLE `feedback`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `images`
--
ALTER TABLE `images`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `locations`
--
ALTER TABLE `locations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `machine_numbers`
--
ALTER TABLE `machine_numbers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=77;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pending_parts`
--
ALTER TABLE `pending_parts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `quotes`
--
ALTER TABLE `quotes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `quote_items`
--
ALTER TABLE `quote_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `service_numbers`
--
ALTER TABLE `service_numbers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service_orders`
--
ALTER TABLE `service_orders`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `tools`
--
ALTER TABLE `tools`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `buildings`
--
ALTER TABLE `buildings`
  ADD CONSTRAINT `buildings_location_id_foreign` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `customer_buildings`
--
ALTER TABLE `customer_buildings`
  ADD CONSTRAINT `customer_buildings_building_id_foreign` FOREIGN KEY (`building_id`) REFERENCES `buildings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `customer_buildings_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
--
-- Database: `mindful_university`
--
CREATE DATABASE IF NOT EXISTS `mindful_university` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `mindful_university`;

-- --------------------------------------------------------

--
-- Table structure for table `academic_terms`
--

CREATE TABLE `academic_terms` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `registration_opens_at` datetime DEFAULT NULL,
  `registration_closes_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('master-mind-university-cache-119d6ba9f2c76b61fe361d923df724f5', 'i:1;', 1795035849),
('master-mind-university-cache-119d6ba9f2c76b61fe361d923df724f5:timer', 'i:1795035849;', 1795035849),
('mastery-mind-university-cache-119d6ba9f2c76b61fe361d923df724f5', 'i:1;', 1795028017),
('mastery-mind-university-cache-119d6ba9f2c76b61fe361d923df724f5:timer', 'i:1795028017;', 1795028017),
('mastery-university-cache-119d6ba9f2c76b61fe361d923df724f5', 'i:2;', 1795023053),
('mastery-university-cache-119d6ba9f2c76b61fe361d923df724f5:timer', 'i:1795023053;', 1795023053),
('mastery-university-cache-356a192b7913b04c54574d18c28d46e6395428ab', 'i:1;', 1795021386),
('mastery-university-cache-356a192b7913b04c54574d18c28d46e6395428ab:timer', 'i:1795021386;', 1795021386),
('mastery-university-cache-9b2b32a4bdedd4c2baab4dd3bd9107f1', 'i:1;', 1795023005),
('mastery-university-cache-9b2b32a4bdedd4c2baab4dd3bd9107f1:timer', 'i:1795023005;', 1795023005),
('mastery-university-cache-a6f155de15268698bea3ed1df3f9aab3', 'i:1;', 1795020963),
('mastery-university-cache-a6f155de15268698bea3ed1df3f9aab3:timer', 'i:1795020963;', 1795020963),
('mastery-university-cache-da4b9237bacccdf19c0760cab7aec4a8359010b0', 'i:1;', 1795022544),
('mastery-university-cache-da4b9237bacccdf19c0760cab7aec4a8359010b0:timer', 'i:1795022544;', 1795022544),
('mastery-university-cache-marykane@gmail.com|127.0.0.1', 'i:1;', 1795023005),
('mastery-university-cache-marykane@gmail.com|127.0.0.1:timer', 'i:1795023005;', 1795023005),
('mastery-university-cache-test@example.com|127.0.0.1', 'i:1;', 1795020963),
('mastery-university-cache-test@example.com|127.0.0.1:timer', 'i:1795020963;', 1795020963),
('mindful-university-cache-119d6ba9f2c76b61fe361d923df724f5', 'i:1;', 1795040460),
('mindful-university-cache-119d6ba9f2c76b61fe361d923df724f5:timer', 'i:1795040460;', 1795040460);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `course_id` int(10) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `course_name` varchar(100) NOT NULL,
  `teacher_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`course_id`, `tenant_id`, `course_name`, `teacher_id`) VALUES
(2, 1, 'Maths', 3);

-- --------------------------------------------------------

--
-- Table structure for table `course_modules`
--

CREATE TABLE `course_modules` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_id` int(10) UNSIGNED NOT NULL,
  `title` varchar(120) NOT NULL,
  `description` text DEFAULT NULL,
  `position` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_prerequisites`
--

CREATE TABLE `course_prerequisites` (
  `course_id` int(10) UNSIGNED NOT NULL,
  `prerequisite_course_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_sections`
--

CREATE TABLE `course_sections` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `course_id` int(10) UNSIGNED NOT NULL,
  `academic_term_id` bigint(20) UNSIGNED NOT NULL,
  `teacher_id` int(10) UNSIGNED NOT NULL,
  `section_name` varchar(80) DEFAULT NULL,
  `delivery_mode` varchar(24) NOT NULL DEFAULT 'in_person',
  `schedule_days` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`schedule_days`)),
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `meeting_url` varchar(2048) DEFAULT NULL,
  `max_capacity` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `enrollment_id` int(10) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `enrollment_status` varchar(20) NOT NULL DEFAULT 'active',
  `enrollment_date` varchar(255) NOT NULL DEFAULT curdate(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `course_section_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lessons`
--

CREATE TABLE `lessons` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_module_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(160) NOT NULL,
  `lesson_type` varchar(16) NOT NULL,
  `content_url` varchar(2048) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `duration_minutes` smallint(5) UNSIGNED DEFAULT NULL,
  `position` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lesson_progress`
--

CREATE TABLE `lesson_progress` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `student_id` int(11) NOT NULL,
  `lesson_id` bigint(20) UNSIGNED NOT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `watch_seconds` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_08_14_170933_add_two_factor_columns_to_users_table', 1),
(5, '2026_01_27_000001_create_teams_table', 1),
(6, '2026_01_27_000002_add_current_team_id_to_users_table', 1),
(7, '2026_11_18_161237_create_tenants_table', 2),
(8, '2026_11_18_161332_create_teachers_table', 2),
(9, '2026_11_18_161410_create_students_table', 2),
(10, '2026_11_18_161441_create_courses_table', 2),
(11, '2026_11_18_161528_create_enrollments_table', 2),
(12, '2026_11_18_170000_add_tenant_id_to_students_table', 3),
(13, '2026_11_18_202433_create_reports_table', 4),
(14, '2026_11_18_230000_create_tenant_roles_and_permissions', 4),
(15, '2026_11_18_231000_create_academic_terms_and_course_sections', 4),
(16, '2026_11_18_233000_add_teacher_accounts_and_course_content_permission', 5),
(17, '2026_11_18_233100_create_course_learning_content', 5);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('TJr8hIBCUkFp66kBH41EoZE0x79LoHFAmKXrOm9P', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJYWGpWTFJjUUFBVWZyVkRmU1pMY2hYSDhvUzlkeFg1MEpUUEE0ODY2IiwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJfcHJldmlvdXMiOnsidXJsIjoiaHR0cDpcL1wvbG9jYWxob3N0OjgwMDBcL2xvZ2luIiwicm91dGUiOiJsb2dpbiJ9fQ==', 1795038929),
('uo9oo5VbbLMF8JeDpxxbqUpCn4gjPTuvvEhbO2W5', 1, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJsT0R1MGI5Z0NPZERmbUN1THRpSFZFa1Vid3RjTXZRUkJTSWg1TnFIIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL2xvY2FsaG9zdDo4MDAwXC9rYW5lcy10ZWFtXC9kYXNoYm9hcmQiLCJyb3V0ZSI6ImRhc2hib2FyZCJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX0sImxvZ2luX3dlYl81OWJhMzZhZGRjMmIyZjk0MDE1ODBmMDE0YzdmNThlYTRlMzA5ODlkIjoxLCJwYXNzd29yZF9oYXNoX3dlYiI6IjM1ZWY1NGE3NTA0NWQxMDI4MDg4NmQ5ZTcwYmE2OTcyNTBmMDljY2VmYWY0MDdjMjcxMjZlZDU3MjcxYjUxMGMifQ==', 1795040984);

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `student_id` int(10) UNSIGNED NOT NULL,
  `tenant_id` int(11) DEFAULT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `grade` varchar(10) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `user_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `teachers`
--

CREATE TABLE `teachers` (
  `teacher_id` int(10) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `subject` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `user_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teachers`
--

INSERT INTO `teachers` (`teacher_id`, `tenant_id`, `first_name`, `last_name`, `subject`, `created_at`, `user_id`) VALUES
(3, 1, 'Fina', 'James', 'Math', '2026-11-18 21:53:02', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `teams`
--

CREATE TABLE `teams` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `is_personal` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teams`
--

INSERT INTO `teams` (`id`, `name`, `slug`, `is_personal`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Kane\'s Team', 'kanes-team', 1, '2026-11-18 22:01:52', '2026-11-18 22:01:52', NULL),
(2, 'Deego Blaze\'s Team', 'deego-blazes-team', 1, '2026-11-18 22:17:17', '2026-11-18 22:17:17', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `team_invitations`
--

CREATE TABLE `team_invitations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(64) NOT NULL,
  `team_id` bigint(20) UNSIGNED NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `invited_by` bigint(20) UNSIGNED NOT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `accepted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `team_members`
--

CREATE TABLE `team_members` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `team_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `role` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `team_members`
--

INSERT INTO `team_members` (`id`, `team_id`, `user_id`, `role`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'owner', '2026-11-18 22:01:52', '2026-11-18 22:01:52'),
(2, 2, 2, 'owner', '2026-11-18 22:17:17', '2026-11-18 22:17:17');

-- --------------------------------------------------------

--
-- Table structure for table `tenants`
--

CREATE TABLE `tenants` (
  `tenant_id` int(10) UNSIGNED NOT NULL,
  `school_name` varchar(100) NOT NULL,
  `address` varchar(200) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenants`
--

INSERT INTO `tenants` (`tenant_id`, `school_name`, `address`, `created_at`) VALUES
(1, 'Mary', NULL, '2026-11-18 22:01:51'),
(2, 'University of Economics', NULL, '2026-11-18 22:17:17');

-- --------------------------------------------------------

--
-- Table structure for table `tenant_roles`
--

CREATE TABLE `tenant_roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `name` varchar(80) NOT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenant_roles`
--

INSERT INTO `tenant_roles` (`id`, `tenant_id`, `name`, `is_system`, `created_at`, `updated_at`) VALUES
(1, 1, 'Administrator', 1, '2026-11-19 01:56:29', '2026-11-19 01:56:29'),
(2, 1, 'Student', 1, '2026-11-19 01:56:29', '2026-11-19 01:56:29'),
(3, 2, 'Administrator', 1, '2026-11-19 01:56:29', '2026-11-19 01:56:29'),
(4, 2, 'Student', 1, '2026-11-19 01:56:29', '2026-11-19 01:56:29'),
(5, 1, 'Teacher', 1, '2026-11-19 02:52:28', '2026-11-19 02:52:28'),
(6, 2, 'Teacher', 1, '2026-11-19 02:52:28', '2026-11-19 02:52:28');

-- --------------------------------------------------------

--
-- Table structure for table `tenant_role_permissions`
--

CREATE TABLE `tenant_role_permissions` (
  `tenant_role_id` bigint(20) UNSIGNED NOT NULL,
  `permission` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenant_role_permissions`
--

INSERT INTO `tenant_role_permissions` (`tenant_role_id`, `permission`) VALUES
(1, 'catalog.view'),
(1, 'course-content.manage'),
(1, 'courses.create'),
(1, 'courses.delete'),
(1, 'courses.update'),
(1, 'courses.view'),
(1, 'enrollments.create'),
(1, 'enrollments.delete'),
(1, 'enrollments.update'),
(1, 'enrollments.view'),
(1, 'reports.create'),
(1, 'reports.view'),
(1, 'roles.manage'),
(1, 'sections.manage'),
(1, 'students.create'),
(1, 'students.delete'),
(1, 'students.update'),
(1, 'students.view'),
(1, 'teachers.create'),
(1, 'teachers.delete'),
(1, 'teachers.update'),
(1, 'teachers.view'),
(1, 'terms.manage'),
(1, 'users.manage'),
(2, 'catalog.view'),
(2, 'enrollments.create'),
(2, 'enrollments.delete'),
(2, 'enrollments.view'),
(3, 'catalog.view'),
(3, 'course-content.manage'),
(3, 'courses.create'),
(3, 'courses.delete'),
(3, 'courses.update'),
(3, 'courses.view'),
(3, 'enrollments.create'),
(3, 'enrollments.delete'),
(3, 'enrollments.update'),
(3, 'enrollments.view'),
(3, 'reports.create'),
(3, 'reports.view'),
(3, 'roles.manage'),
(3, 'sections.manage'),
(3, 'students.create'),
(3, 'students.delete'),
(3, 'students.update'),
(3, 'students.view'),
(3, 'teachers.create'),
(3, 'teachers.delete'),
(3, 'teachers.update'),
(3, 'teachers.view'),
(3, 'terms.manage'),
(3, 'users.manage'),
(4, 'catalog.view'),
(4, 'enrollments.create'),
(4, 'enrollments.delete'),
(4, 'enrollments.view'),
(5, 'course-content.manage'),
(5, 'courses.view'),
(6, 'course-content.manage'),
(6, 'courses.view');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tenant_id` int(11) NOT NULL,
  `tenant_role_id` bigint(20) UNSIGNED DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `current_team_id` bigint(20) UNSIGNED DEFAULT NULL,
  `two_factor_secret` text DEFAULT NULL,
  `two_factor_recovery_codes` text DEFAULT NULL,
  `two_factor_confirmed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `tenant_id`, `tenant_role_id`, `name`, `email`, `email_verified_at`, `password`, `current_team_id`, `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Kane', 'mkane@gmail.com', NULL, '$2y$12$3oNzwGaOMdHW0TvLi8f7n.0vhVF.gyQ9bED8Tp0w7HtyI/YEGyGIq', 1, NULL, NULL, NULL, NULL, '2026-11-18 22:01:52', '2026-11-18 22:01:52'),
(2, 2, 3, 'Deego Blaze', 'deegoblaze@outlook.com', NULL, '$2y$12$9TIZCS8SSC/uTOc.OkJngeKM.4yjXxsu97QXwxfnWY/ZYEkM/QoHW', 2, NULL, NULL, NULL, NULL, '2026-11-18 22:17:17', '2026-11-18 22:17:17');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `academic_terms`
--
ALTER TABLE `academic_terms`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `academic_terms_tenant_id_name_unique` (`tenant_id`,`name`),
  ADD KEY `academic_terms_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`course_id`);

--
-- Indexes for table `course_modules`
--
ALTER TABLE `course_modules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_modules_course_id_index` (`course_id`);

--
-- Indexes for table `course_prerequisites`
--
ALTER TABLE `course_prerequisites`
  ADD PRIMARY KEY (`course_id`,`prerequisite_course_id`);

--
-- Indexes for table `course_sections`
--
ALTER TABLE `course_sections`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_sections_tenant_id_index` (`tenant_id`),
  ADD KEY `course_sections_course_id_index` (`course_id`),
  ADD KEY `course_sections_academic_term_id_index` (`academic_term_id`),
  ADD KEY `course_sections_teacher_id_index` (`teacher_id`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`enrollment_id`),
  ADD UNIQUE KEY `enrollments_student_id_course_section_id_unique` (`student_id`,`course_section_id`),
  ADD KEY `enrollments_course_section_id_index` (`course_section_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `lessons`
--
ALTER TABLE `lessons`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lessons_course_module_id_position_index` (`course_module_id`,`position`);

--
-- Indexes for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `lesson_progress_student_id_lesson_id_unique` (`student_id`,`lesson_id`),
  ADD KEY `lesson_progress_lesson_id_foreign` (`lesson_id`),
  ADD KEY `lesson_progress_student_id_index` (`student_id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reports_user_id_foreign` (`user_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`student_id`),
  ADD UNIQUE KEY `students_user_id_unique` (`user_id`),
  ADD KEY `students_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `teachers`
--
ALTER TABLE `teachers`
  ADD PRIMARY KEY (`teacher_id`),
  ADD UNIQUE KEY `teachers_user_id_unique` (`user_id`);

--
-- Indexes for table `teams`
--
ALTER TABLE `teams`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `teams_slug_unique` (`slug`);

--
-- Indexes for table `team_invitations`
--
ALTER TABLE `team_invitations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `team_invitations_code_unique` (`code`),
  ADD KEY `team_invitations_team_id_foreign` (`team_id`),
  ADD KEY `team_invitations_invited_by_foreign` (`invited_by`);

--
-- Indexes for table `team_members`
--
ALTER TABLE `team_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `team_members_team_id_user_id_unique` (`team_id`,`user_id`),
  ADD KEY `team_members_user_id_foreign` (`user_id`);

--
-- Indexes for table `tenants`
--
ALTER TABLE `tenants`
  ADD PRIMARY KEY (`tenant_id`);

--
-- Indexes for table `tenant_roles`
--
ALTER TABLE `tenant_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tenant_roles_tenant_id_name_unique` (`tenant_id`,`name`),
  ADD KEY `tenant_roles_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `tenant_role_permissions`
--
ALTER TABLE `tenant_role_permissions`
  ADD PRIMARY KEY (`tenant_role_id`,`permission`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD KEY `users_current_team_id_foreign` (`current_team_id`),
  ADD KEY `users_tenant_role_id_index` (`tenant_role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `academic_terms`
--
ALTER TABLE `academic_terms`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `course_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `course_modules`
--
ALTER TABLE `course_modules`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `course_sections`
--
ALTER TABLE `course_sections`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `enrollment_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `student_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `teachers`
--
ALTER TABLE `teachers`
  MODIFY `teacher_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `teams`
--
ALTER TABLE `teams`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `team_invitations`
--
ALTER TABLE `team_invitations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `team_members`
--
ALTER TABLE `team_members`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `tenants`
--
ALTER TABLE `tenants`
  MODIFY `tenant_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `tenant_roles`
--
ALTER TABLE `tenant_roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `course_modules`
--
ALTER TABLE `course_modules`
  ADD CONSTRAINT `course_modules_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`) ON DELETE CASCADE;

--
-- Constraints for table `lessons`
--
ALTER TABLE `lessons`
  ADD CONSTRAINT `lessons_course_module_id_foreign` FOREIGN KEY (`course_module_id`) REFERENCES `course_modules` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  ADD CONSTRAINT `lesson_progress_lesson_id_foreign` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `students_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `teachers`
--
ALTER TABLE `teachers`
  ADD CONSTRAINT `teachers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `team_invitations`
--
ALTER TABLE `team_invitations`
  ADD CONSTRAINT `team_invitations_invited_by_foreign` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `team_invitations_team_id_foreign` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `team_members`
--
ALTER TABLE `team_members`
  ADD CONSTRAINT `team_members_team_id_foreign` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `team_members_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_current_team_id_foreign` FOREIGN KEY (`current_team_id`) REFERENCES `teams` (`id`) ON DELETE SET NULL;
--
-- Database: `partners_market`
--
CREATE DATABASE IF NOT EXISTS `partners_market` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `partners_market`;

-- --------------------------------------------------------

--
-- Table structure for table `admin_activity`
--

CREATE TABLE `admin_activity` (
  `id` int(10) UNSIGNED NOT NULL,
  `admin_id` int(10) UNSIGNED DEFAULT NULL,
  `activity_type` varchar(50) DEFAULT NULL,
  `activity_details` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_activity`
--

INSERT INTO `admin_activity` (`id`, `admin_id`, `activity_type`, `activity_details`, `ip_address`, `created_at`) VALUES
(1, 2, 'login', NULL, '::1', '2026-03-08 02:59:38'),
(2, 2, 'logout', NULL, '::1', '2026-03-08 02:59:43'),
(3, 1, 'login', NULL, '::1', '2026-03-08 03:00:30'),
(4, 1, 'login', NULL, '::1', '2026-03-08 03:39:00');

-- --------------------------------------------------------

--
-- Table structure for table `admin_login_attempts`
--

CREATE TABLE `admin_login_attempts` (
  `id` int(10) UNSIGNED NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `attempt_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `successful` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_login_attempts`
--

INSERT INTO `admin_login_attempts` (`id`, `email`, `ip_address`, `attempt_time`, `successful`) VALUES
(1, 'admin@partnersmarket.com', '::1', '2026-03-08 02:11:29', 0),
(2, 'superadmin@partnersmarket.com', '::1', '2026-03-08 02:44:29', 0),
(3, 'superadmin@partnersmarket.com', '::1', '2026-03-08 02:44:34', 0);

-- --------------------------------------------------------

--
-- Table structure for table `admin_roles`
--

CREATE TABLE `admin_roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `admin_id` int(10) UNSIGNED DEFAULT NULL,
  `role_id` int(10) UNSIGNED DEFAULT NULL,
  `assigned_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `assigned_by` int(10) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_roles`
--

INSERT INTO `admin_roles` (`id`, `admin_id`, `role_id`, `assigned_at`, `assigned_by`) VALUES
(1, 1, 1, '2026-03-08 02:39:52', NULL),
(2, 1, 2, '2026-03-08 02:39:52', NULL),
(3, 1, 3, '2026-03-08 02:39:52', NULL),
(4, 1, 4, '2026-03-08 02:39:52', NULL),
(5, 1, 5, '2026-03-08 02:39:52', NULL),
(6, 1, 6, '2026-03-08 02:39:52', NULL),
(7, 1, 7, '2026-03-08 02:39:52', NULL),
(8, 1, 8, '2026-03-08 02:39:52', NULL),
(9, 2, 3, '2026-03-08 02:39:52', NULL),
(10, 3, 4, '2026-03-08 02:39:52', NULL),
(11, 4, 5, '2026-03-08 02:39:52', NULL),
(12, 5, 6, '2026-03-08 02:39:52', NULL),
(13, 6, 7, '2026-03-08 02:39:52', NULL),
(14, 7, 8, '2026-03-08 02:39:52', NULL),
(15, 8, 5, '2026-03-08 02:39:52', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `remember_token` varchar(255) DEFAULT NULL,
  `email_verified` tinyint(1) DEFAULT 0,
  `email_verification_token` varchar(255) DEFAULT NULL,
  `two_factor_secret` varchar(255) DEFAULT NULL,
  `two_factor_enabled` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `username`, `email`, `password`, `name`, `status`, `last_login`, `created_at`, `updated_at`, `remember_token`, `email_verified`, `email_verification_token`, `two_factor_secret`, `two_factor_enabled`) VALUES
(1, 'admin', 'admin@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Admin User', 'active', '2026-03-08 03:39:00', '2025-09-01 13:00:00', '2026-03-08 03:39:00', NULL, 1, NULL, NULL, 0),
(2, 'superadmin', 'superadmin@partnersmarket.com', '$2a$12$3aA4jYADW/aNL.98VCHoz.ijIoc3HsowrPIb1UAlr9UsqMllTodEK', 'Super Admin', 'active', '2026-03-08 02:59:38', '2026-03-08 02:04:05', '2026-03-08 02:59:38', NULL, 1, NULL, NULL, 0),
(3, 'partner1', 'partner1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Partner One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(4, 'agent1', 'agent1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Agent One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(5, 'customer1', 'customer1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Customer One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(6, 'manager1', 'manager1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Manager One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(7, 'editor1', 'editor1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Editor One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(8, 'viewer1', 'viewer1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Viewer One', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0),
(9, 'custom1', 'custom1@partnersmarket.com', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'Custom Role User', 'active', '2026-03-08 02:04:05', '2026-03-08 02:04:05', '2026-03-08 02:04:05', NULL, 1, NULL, NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `agents`
--

CREATE TABLE `agents` (
  `id` int(10) UNSIGNED NOT NULL,
  `partner_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `whatsapp_number` varchar(30) DEFAULT NULL,
  `messaging_tool` varchar(50) DEFAULT NULL,
  `photo_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `agents`
--

INSERT INTO `agents` (`id`, `partner_id`, `name`, `email`, `phone`, `whatsapp_number`, `messaging_tool`, `photo_path`, `created_at`) VALUES
(1, 1, 'Agent One', 'agent1@automaxdealers.com', '+1-555-123-4500', '+15551234500', 'Telegram', NULL, '2025-09-04 20:39:21'),
(2, 2, 'Agent Two', 'agent.two@speedlinemotors.com', '+1-555-234-5678', '+15552345678', 'WhatsApp', NULL, '2025-09-04 20:39:21'),
(3, 3, 'Agent Three', 'agent.three@luxuryridesinc.com', '+1-555-345-6789', '+15553456789', 'Telegram', NULL, '2025-09-04 20:39:21'),
(4, 4, 'Agent Four', 'agent.four@powerdriveautos.com', '+1-555-456-7890', '+15554567890', 'WhatsApp', NULL, '2025-09-04 20:39:21'),
(5, 5, 'Agent Five', 'agent.five@velocitywheels.com', '+1-555-567-8901', '+15555678901', 'Telegram', NULL, '2025-09-04 20:39:21'),
(6, 6, 'Agent Six', 'agent.six@eliteinteriors.com', '+1-555-678-9012', '+15556789012', 'WhatsApp', NULL, '2025-09-05 03:24:44'),
(7, 7, 'Agent Seven', 'agent.seven@decoluxefurniture.com', '+1-555-789-0123', '+15557890123', 'Telegram', NULL, '2025-09-05 03:24:44'),
(8, 8, 'Agent Eight', 'agent.eight@stylehausapparel.com', '+1-555-890-1234', '+15558901234', 'WhatsApp', NULL, '2025-09-05 03:24:44'),
(9, 9, 'Agent Nine', 'agent.nine@urbanvogue.com', '+1-555-901-2345', '+15559012345', 'Telegram', NULL, '2025-09-05 03:24:44'),
(10, 10, 'Agent Ten', 'agent.ten@nextgenautos.com', '+1-555-012-3450', '+15550123450', 'WhatsApp', NULL, '2025-09-05 03:24:44'),
(11, 1, 'Agent Eleven', 'agent11@automaxdealers.com', '+1-757-262-89891', '+1-757-262-8900', 'WhatsApp', NULL, '2025-09-12 22:22:55'),
(13, 1, 'Agent Twelve', 'agent12@automaxdealers.com', '+1-777-676-2002', '+1-777-676-2002', 'Telegram', NULL, '2025-09-13 22:36:52'),
(18, 1, 'Agent Thirteen', 'agent13@automaxdealers.com', '+ 1 575 808-3804', '+ 1 575 808-3804', 'Telegram', NULL, '2025-10-03 23:27:56'),
(22, 1, 'Agent Sixteen', 'agent16@gmail.com', '+1 723-838-8338', '+1 723-838-8338', 'WhatsApp', NULL, '2025-10-11 19:30:10');

-- --------------------------------------------------------

--
-- Table structure for table `agent_contacts`
--

CREATE TABLE `agent_contacts` (
  `id` int(10) UNSIGNED NOT NULL,
  `agent_id` int(10) UNSIGNED DEFAULT NULL,
  `contact_type` varchar(50) DEFAULT NULL,
  `contact_value` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `api_keys`
--

CREATE TABLE `api_keys` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `api_key` varchar(255) DEFAULT NULL,
  `secret_key` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `description`) VALUES
(1, 'Furniture', 'Home and office furniture.'),
(2, 'Clothing', 'Apparel and fashion items'),
(3, 'Cars', 'Vehicles and automobiles');

-- --------------------------------------------------------

--
-- Table structure for table `commissions`
--

CREATE TABLE `commissions` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED DEFAULT NULL,
  `partner_id` int(10) UNSIGNED DEFAULT NULL,
  `agent_id` int(10) UNSIGNED DEFAULT NULL,
  `commission_amount` decimal(10,2) DEFAULT NULL,
  `commission_rate` decimal(5,2) DEFAULT NULL,
  `status` enum('pending','paid','cancelled') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `paid_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `commission_logs`
--

CREATE TABLE `commission_logs` (
  `id` int(10) UNSIGNED NOT NULL,
  `commission_id` int(10) UNSIGNED DEFAULT NULL,
  `previous_status` enum('pending','paid','cancelled') DEFAULT NULL,
  `new_status` enum('pending','paid','cancelled') DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `email_settings`
--

CREATE TABLE `email_settings` (
  `id` int(10) UNSIGNED NOT NULL,
  `smtp_server` varchar(255) DEFAULT NULL,
  `smtp_port` int(11) DEFAULT NULL,
  `smtp_user` varchar(255) DEFAULT NULL,
  `smtp_password` varchar(255) DEFAULT NULL,
  `use_ssl` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `email_templates`
--

CREATE TABLE `email_templates` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `body` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `integrations`
--

CREATE TABLE `integrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `api_key` varchar(255) DEFAULT NULL,
  `api_secret` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `leads`
--

CREATE TABLE `leads` (
  `id` int(10) UNSIGNED NOT NULL,
  `partner_id` int(10) UNSIGNED DEFAULT NULL,
  `product_id` int(10) UNSIGNED DEFAULT NULL,
  `customer_name` varchar(150) DEFAULT NULL,
  `customer_email` varchar(150) DEFAULT NULL,
  `customer_phone` varchar(30) DEFAULT NULL,
  `status` enum('New','Open','In Progress','Open deal','Unqualified','Attempted to contact','Connected','Bad timing') DEFAULT 'New',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `last_interaction_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(10) UNSIGNED NOT NULL,
  `lead_id` int(10) UNSIGNED DEFAULT NULL,
  `agent_id` int(10) UNSIGNED DEFAULT NULL,
  `message_text` text DEFAULT NULL,
  `sent_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `channel` enum('WhatsApp','Telegram','Email','SMS','Other') DEFAULT 'Other'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `message` text DEFAULT NULL,
  `read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(10) UNSIGNED NOT NULL,
  `lead_id` int(10) UNSIGNED DEFAULT NULL,
  `product_id` int(10) UNSIGNED DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `order_reference` varchar(50) DEFAULT NULL,
  `order_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `estimated_delivery` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  `status` enum('Pending','Processing','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
  `total_amount` decimal(12,2) DEFAULT NULL,
  `commission` decimal(10,2) DEFAULT NULL,
  `priority` enum('Low','Medium','High') DEFAULT 'Medium'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_logs`
--

CREATE TABLE `order_logs` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED DEFAULT NULL,
  `log_time` timestamp NOT NULL DEFAULT current_timestamp(),
  `log_message` text DEFAULT NULL,
  `user_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_status_history`
--

CREATE TABLE `order_status_history` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED DEFAULT NULL,
  `status` enum('Pending','Processing','Shipped','Delivered','Cancelled') DEFAULT NULL,
  `changed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `partners`
--

CREATE TABLE `partners` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `password` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive','pending') DEFAULT 'active',
  `remember_token` varchar(255) DEFAULT NULL,
  `last_login` timestamp NULL DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `email_verified` tinyint(1) DEFAULT 0,
  `email_verification_token` varchar(255) DEFAULT NULL,
  `two_factor_secret` varchar(255) DEFAULT NULL,
  `two_factor_enabled` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `partners`
--

INSERT INTO `partners` (`id`, `name`, `email`, `phone`, `address`, `created_at`, `password`, `status`, `remember_token`, `last_login`, `profile_photo`, `email_verified`, `email_verification_token`, `two_factor_secret`, `two_factor_enabled`) VALUES
(1, 'AutoMax Dealers', 'contact@automaxdealers.com', '+1-800-101-1001', '101 First Ave', '2025-08-31 13:35:44', '$2y$10$Jjd4LwUfEQtA.gxvv31gZuOwBSBykoGwOb/nISvkFyEMt6tv6zYPW', 'active', NULL, '2026-11-07 17:24:50', NULL, 0, NULL, NULL, 0),
(2, 'SpeedLine Motors', 'support@speedlinemotors.com', '+1-800-101-0002', '200 Second St', '2025-08-31 13:35:44', '$2y$10$M3.JYPzFQATRKnUEDrCuLeODgvkHBqM5BQ.ZOujiGhNhss8coHpLK', 'active', NULL, '2026-11-07 15:12:05', NULL, 0, NULL, NULL, 0),
(3, 'Luxury Rides Inc', 'info@luxuryridesinc.com', '+1-800-101-0003', '300 Third Blvd', '2025-08-31 13:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, '2026-03-08 14:17:45', NULL, 0, NULL, NULL, 0),
(4, 'PowerDrive Autos', 'sales@powerdriveautos.com', '+1-800-101-0004', '400 Fourth Dr', '2025-08-31 13:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(5, 'Velocity Wheels', 'contact@velocitywheels.com', '+1-800-101-0005', '500 Fifth Rd', '2025-08-31 13:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(6, 'Elite Interiors', 'service@eliteinteriors.com', '+1-800-202-1001', '600 Sixth Ave', '2025-08-31 18:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(7, 'DecoLuxe Furniture', 'sales@decoluxefurniture.com', '+1-800-202-1002', '700 Seventh St', '2025-08-31 18:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(8, 'StyleHaus Apparel', 'contact@stylehausapparel.com', '+1-800-303-2001', '800 Eighth Blvd', '2025-08-31 18:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(9, 'Urban Vogue', 'info@urbanvogue.com', '+1-800-303-2002', '900 Ninth Rd', '2025-08-31 18:35:44', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, '2025-09-14 01:19:33', NULL, 0, NULL, NULL, 0),
(10, 'NextGen Clothing', 'sales@nextgenclothing.com', '+1-800-404-3001', '1000 Tenth Ln', '2025-09-09 14:05:00', '$2a$12$RZ4rBs/QpdmBwI8w3WqkounAzHjlGSt7voXR7BjgGee/s7cY3EoKC', 'active', NULL, NULL, NULL, 0, NULL, NULL, 0),
(11, 'Elara & Co. Luxury Furniture', 'contact@elaraandco.com', '1 212 555-8743', '245 Madison Avenue, New York, NY 10016', '2025-09-11 19:06:49', '$2y$10$WUASfSrjwWN6TQatPvN1/..oUPGEOc92Og6JoahSVLpUU5eeWvNRC', 'active', NULL, '2025-09-11 19:10:25', NULL, 0, NULL, NULL, 0),
(14, 'Johnson & Co', 'jco@johnsonco.com', '+1-757-900-3781', '27 Industry Ave, Texus', '2025-09-11 19:48:51', '$2y$10$i7m1XPzAj6oOAQwkWPU9DOyOfuRgHSqS2m8Z0DfqRLGmFkwOr9Psq', 'pending', NULL, '2025-09-11 19:58:10', NULL, 0, NULL, NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `partner_activity`
--

CREATE TABLE `partner_activity` (
  `id` int(10) UNSIGNED NOT NULL,
  `partner_id` int(10) UNSIGNED NOT NULL,
  `activity_type` enum('login','logout','create_lead','update_lead','create_order','update_order','update_profile','change_password') NOT NULL,
  `activity_details` text DEFAULT NULL,
  `ip_address` varchar(45) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `partner_activity`
--

INSERT INTO `partner_activity` (`id`, `partner_id`, `activity_type`, `activity_details`, `ip_address`, `created_at`) VALUES
(1, 1, 'login', NULL, '::1', '2026-03-08 02:26:45'),
(2, 1, 'login', NULL, '::1', '2026-03-08 03:03:43'),
(3, 2, 'login', NULL, '::1', '2026-03-08 03:25:57'),
(4, 1, 'login', NULL, '::1', '2026-03-08 12:42:51'),
(5, 1, 'login', NULL, '::1', '2026-03-08 12:57:37'),
(6, 1, 'login', NULL, '::1', '2026-03-08 13:15:12'),
(7, 1, 'login', NULL, '::1', '2026-03-08 13:19:46'),
(8, 1, 'login', NULL, '::1', '2026-03-08 14:09:08'),
(9, 3, 'login', NULL, '::1', '2026-03-08 14:17:45'),
(10, 1, 'login', NULL, '::1', '2026-11-07 13:16:53'),
(11, 1, 'login', NULL, '::1', '2026-11-07 13:54:16'),
(12, 1, 'login', NULL, '::1', '2026-11-07 14:00:34'),
(13, 2, 'login', NULL, '::1', '2026-11-07 15:12:05'),
(14, 1, 'login', NULL, '::1', '2026-11-07 15:20:18'),
(15, 1, 'login', NULL, '::1', '2026-11-07 15:38:47'),
(16, 1, 'login', NULL, '::1', '2026-11-07 15:49:16'),
(17, 1, 'login', NULL, '::1', '2026-11-07 16:09:20'),
(18, 1, 'login', NULL, '::1', '2026-11-07 16:13:05'),
(19, 1, 'login', NULL, '::1', '2026-11-07 17:24:50');

-- --------------------------------------------------------

--
-- Table structure for table `partner_categories`
--

CREATE TABLE `partner_categories` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `partner_preferences`
--

CREATE TABLE `partner_preferences` (
  `partner_id` int(10) UNSIGNED NOT NULL,
  `notification_email` tinyint(1) DEFAULT 1,
  `notification_sms` tinyint(1) DEFAULT 0,
  `language` varchar(10) DEFAULT 'en',
  `timezone` varchar(50) DEFAULT 'UTC',
  `date_format` varchar(20) DEFAULT 'Y-m-d',
  `theme` varchar(20) DEFAULT 'light'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `partner_preferences`
--

INSERT INTO `partner_preferences` (`partner_id`, `notification_email`, `notification_sms`, `language`, `timezone`, `date_format`, `theme`) VALUES
(1, 1, 1, 'en', 'UTC', 'Y-m-d', 'light'),
(2, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(3, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(4, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(5, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(6, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(7, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(8, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(9, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(10, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(11, 1, 0, 'en', 'UTC', 'Y-m-d', 'light'),
(14, 1, 0, 'en', 'UTC', 'Y-m-d', 'light');

-- --------------------------------------------------------

--
-- Table structure for table `partner_subcategories`
--

CREATE TABLE `partner_subcategories` (
  `id` int(10) UNSIGNED NOT NULL,
  `category_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(10) UNSIGNED NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `token` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(10) UNSIGNED NOT NULL,
  `partner_id` int(10) UNSIGNED DEFAULT NULL,
  `category_id` int(10) UNSIGNED DEFAULT NULL,
  `agent_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(200) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `stock` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `partner_id`, `category_id`, `agent_id`, `name`, `description`, `price`, `image_path`, `created_at`, `stock`) VALUES
(1, 1, 1, 1, 'Arm Chair', 'A comfortable armchair perfect for your living room or study. Features ergonomic design and premium upholstery for maximum comfort.', 120.00, 'assets/img/categories/furnitures/arm-chair.png', '2025-09-05 12:09:37', 0),
(2, 2, 1, 2, 'Couch', 'A spacious and comfortable couch, ideal for family gatherings. Made with high-quality materials and designed to last for years.', 300.00, 'assets/img/categories/furnitures/couch.png', '2025-09-05 12:09:37', 0),
(3, 3, 1, 3, 'Cushion Chair', 'A soft cushioned chair that provides excellent comfort. Perfect for long sitting sessions with its supportive back and seat cushions.', 130.00, 'assets/img/categories/furnitures/cusion-chair.png', '2025-09-05 12:09:37', 0),
(4, 4, 1, 4, 'Double Stool', 'A practical double stool, perfect for kitchens or bars. Features sturdy construction and a comfortable seating surface.', 80.00, 'assets/img/categories/furnitures/double-stool.jpg', '2025-09-05 12:09:37', 0),
(5, 5, 1, 5, 'Living Room Set', 'A complete living room set that includes sofa, chairs, and tables. Designed to create a cohesive and stylish look in your living space.', 750.00, 'assets/img/categories/furnitures/living-room-set.jpg', '2025-09-05 12:09:37', 0),
(6, 1, 1, 1, 'Luxury Bed', 'An elegant luxury bed designed for a comfortable night\'s sleep. Features premium materials and exquisite craftsmanship.', 1200.00, 'assets/img/categories/furnitures/luxury-bed.jpg', '2025-09-05 12:09:37', 0),
(7, 2, 1, 2, 'Luxury Dining Table', 'A sophisticated dining table perfect for dinner parties. Crafted from high-quality wood with a beautiful finish that enhances any dining room.', 2000.00, 'assets/img/categories/furnitures/luxury-dining-exquisite-boulle-marquetry-work.jpg', '2025-09-05 12:09:37', 0),
(8, 3, 1, 3, 'Luxury Living Room Belvedere', 'A premium living room set with elegant design and comfort. Combines style with functionality for the ultimate living experience.', 1800.00, 'assets/img/categories/furnitures/luxury-living-room-belvedere.jpg', '2025-09-05 12:09:37', 0),
(9, 4, 1, 4, 'Modern Drawer Chest', 'A contemporary drawer chest with ample storage space. Features a sleek design that complements modern bedroom decor.', 400.00, 'assets/img/categories/furnitures/modern-drawer-bedroom-chest.jpg', '2025-09-05 12:09:37', 0),
(10, 5, 1, 5, 'Small Table', 'A compact table suitable for small spaces or as a side table. Versatile design that fits in various room settings.', 150.00, 'assets/img/categories/furnitures/small-table.jpg', '2025-09-05 12:09:37', 0),
(11, 1, 1, 1, 'Sofa Model 1', 'Comfortable sofa with modern design and durable upholstery. Perfect for relaxing after a long day.', 350.00, 'assets/img/categories/furnitures/sofa1.jpg', '2025-09-05 12:09:37', 0),
(12, 2, 1, 2, 'Sofa Model 2', 'Stylish sofa featuring plush cushions and sturdy construction. Adds elegance to any living room.', 360.00, 'assets/img/categories/furnitures/sofa2.jpg', '2025-09-05 12:09:37', 0),
(13, 3, 1, 3, 'Sofa Model 3', 'Contemporary sofa with clean lines and comfortable seating. Ideal for modern home decor.', 370.00, 'assets/img/categories/furnitures/sofa3.jpg', '2025-09-05 12:09:37', 0),
(14, 4, 1, 4, 'Stool', 'A simple yet functional stool for various uses. Lightweight and durable with a timeless design.', 75.00, 'assets/img/categories/furnitures/stool.jpg', '2025-09-05 12:09:37', 0),
(15, 5, 1, 5, 'Tall Chair', 'A high chair suitable for bars or high countertops. Features a footrest for added comfort and stability.', 95.00, 'assets/img/categories/furnitures/tall-chair.png', '2025-09-05 12:09:37', 0),
(16, 1, 2, 1, 'Black Bag', 'A stylish black bag suitable for both casual and formal occasions. Features multiple compartments for organization.', 250.00, 'assets/img/categories/clothing/black-bag.jpg', '2025-09-05 12:12:40', 0),
(17, 2, 2, 2, 'Black Dress (Front)', 'An elegant black dress with a flattering front design. Perfect for special events and formal occasions.', 120.00, 'assets/img/categories/clothing/black-dress-front.jpg', '2025-09-05 12:12:40', 0),
(18, 3, 2, 3, 'Black Dress', 'A classic black dress perfect for any formal event. Made from high-quality fabric with a comfortable fit.', 115.00, 'assets/img/categories/clothing/black-dress.jpg', '2025-09-05 12:12:40', 0),
(19, 4, 2, 4, 'Blue Shirt', 'A versatile blue shirt suitable for both casual and business wear. Made from breathable fabric for all-day comfort.', 40.00, 'assets/img/categories/clothing/blue-shirt.jpg', '2025-09-05 12:12:40', 0),
(20, 5, 2, 5, 'Brown Shoe', 'Durable brown shoes that combine style and comfort. Features quality craftsmanship and a timeless design.', 70.00, 'assets/img/categories/clothing/brown-shoe.jpg', '2025-09-05 12:12:40', 0),
(21, 1, 2, 1, 'Female Green Coat', 'A warm and stylish green coat for women. Perfect for cold weather while maintaining a fashionable look.', 90.00, 'assets/img/categories/clothing/female-green-coat.jpg', '2025-09-05 12:12:40', 0),
(22, 2, 2, 2, 'Female Green Hoodie', 'A comfortable green hoodie for casual wear. Made from soft material with a relaxed fit.', 85.00, 'assets/img/categories/clothing/female-green-woodie.jpg', '2025-09-05 12:12:40', 0),
(23, 3, 2, 3, 'Female Red Hoodie', 'A cozy red hoodie perfect for cooler days. Features a front pocket and adjustable hood.', 88.00, 'assets/img/categories/clothing/female-red-hoodie.jpg', '2025-09-05 12:12:40', 0),
(24, 4, 2, 4, 'Gray Sweat Pant', 'Comfortable gray sweatpants for lounging or exercise. Made from soft, breathable fabric.', 45.00, 'assets/img/categories/clothing/gray-swaet-pant.jpg', '2025-09-05 12:12:40', 0),
(25, 5, 2, 5, 'Gray T-shirt', 'A basic gray t-shirt made from quality materials. Versatile piece that pairs well with any outfit.', 35.00, 'assets/img/categories/clothing/gray-tshirt.jpg', '2025-09-05 12:12:40', 0),
(26, 1, 2, 1, 'Green Shirt', 'A vibrant green shirt that adds color to your wardrobe. Suitable for both casual and semi-formal occasions.', 42.00, 'assets/img/categories/clothing/green-shirt.jpg', '2025-09-05 12:12:40', 0),
(27, 2, 2, 2, 'Men Green Shirt', 'A stylish green shirt designed for men. Features a modern cut and comfortable fit.', 44.00, 'assets/img/categories/clothing/men-greean-shirt.jpg', '2025-09-05 12:12:40', 0),
(28, 3, 2, 3, 'Pajama Set', 'A comfortable pajama set for a good night\'s sleep. Made from soft, breathable fabric.', 60.00, 'assets/img/categories/clothing/pajama.jpg', '2025-09-05 12:12:40', 0),
(29, 4, 2, 4, 'Purple Sweat Pant', 'Trendy purple sweatpants for a casual look. Features an elastic waistband and comfortable fit.', 48.00, 'assets/img/categories/clothing/purple-sweat-pant.jpg', '2025-09-05 12:12:40', 0),
(30, 5, 2, 5, 'Smart Watch', 'A feature-rich smartwatch that complements any outfit. Tracks fitness, receives notifications, and more.', 150.00, 'assets/img/categories/clothing/smart-watch.jpg', '2025-09-05 12:12:40', 0),
(31, 1, 3, 1, '1951 Alfa Romeo 6C 2500', 'A classic 1951 Alfa Romeo 6C 2500, representing the pinnacle of Italian automotive design and engineering from the post-war era. Features elegant coachwork and a powerful inline-six engine.', 250000.00, 'assets/img/categories/cars/1951-alfa-romeo-6c-2500.jpeg', '2025-09-05 12:27:52', 0),
(32, 2, 3, 2, '2025 Lexus LC500', 'A luxury sports coupe with cutting-edge technology and performance. Combines Japanese precision with breathtaking design.', 98000.00, 'assets/img/categories/cars/2025-lexus-lc500.jpg', '2025-09-05 12:27:52', 0),
(33, 3, 3, 3, 'Audi R8', 'A high-performance sports car with exceptional handling and speed. Features Audi\'s Quattro all-wheel-drive system and a powerful V10 engine.', 140000.00, 'assets/img/categories/cars/audi-r8-car.jpg', '2025-09-05 12:27:52', 0),
(34, 4, 3, 4, 'Mercedes-Benz', 'A luxury vehicle known for comfort, safety, and elegant design. Combines German engineering with sophisticated styling.', 110000.00, 'assets/img/categories/cars/benz.jpg', '2025-09-05 12:27:52', 0),
(35, 5, 3, 5, 'BMW i8', 'A futuristic plug-in hybrid sports car with innovative design. Features scissor doors and advanced carbon fiber construction.', 135000.00, 'assets/img/categories/cars/bmw-i8.jpg', '2025-09-05 12:27:52', 0),
(36, 1, 3, 1, 'Concours of Elegance 2024 Model', 'A limited edition luxury car showcasing exquisite craftsmanship. Represents the finest in automotive design and engineering.', 300000.00, 'assets/img/categories/cars/concours-of-elegance-2024.jpg', '2025-09-05 12:27:52', 0),
(37, 2, 3, 2, 'Dodge Challenger R/T', 'A powerful muscle car with classic American styling. Features a Hemi V8 engine and retro-inspired design.', 65000.00, 'assets/img/categories/cars/dodge-challenger-rt.jpg', '2025-09-05 12:27:52', 0),
(38, 3, 3, 3, 'Ferrari V12', 'An exotic supercar with a powerful V12 engine and stunning design. Represents the pinnacle of Italian performance and luxury.', 280000.00, 'assets/img/categories/cars/ferrari_v12.jpg', '2025-09-05 12:27:52', 0),
(39, 4, 3, 4, 'McLaren P1', 'A hybrid hypercar that combines extreme performance with cutting-edge technology. Features active aerodynamics and carbon fiber construction.', 1200000.00, 'assets/img/categories/cars/mclaren-p1.jpg', '2025-09-05 12:27:52', 0),
(40, 5, 3, 5, 'Rimac Nevera R', 'An all-electric hypercar with mind-blowing acceleration and performance. Represents the future of automotive engineering.', 2200000.00, 'assets/img/categories/cars/rimac-nevera-r.jpg', '2025-09-05 12:27:52', 0),
(41, 1, 3, 1, 'Rolls-Royce Ghost', 'The epitome of luxury and refinement in automotive engineering. Offers unparalleled comfort and craftsmanship.', 350000.00, 'assets/img/categories/cars/rolls-royce-ghostbb.jpg', '2025-09-05 12:27:52', 0),
(42, 6, 1, 6, 'Arm Chair', 'A comfortable armchair perfect for your living room or study. Features ergonomic design and premium upholstery for maximum comfort.', 120.00, 'assets/img/categories/furnitures/arm-chair.png', '2025-09-05 13:21:42', 0),
(43, 6, 1, 6, 'Couch', 'A spacious and comfortable couch, ideal for family gatherings. Made with high-quality materials and designed to last for years.', 300.00, 'assets/img/categories/furnitures/couch.png', '2025-09-05 13:21:42', 0),
(44, 6, 1, 6, 'Cushion Chair', 'A soft cushioned chair that provides excellent comfort. Perfect for long sitting sessions with its supportive back and seat cushions.', 130.00, 'assets/img/categories/furnitures/cusion-chair.png', '2025-09-05 13:21:42', 0),
(45, 6, 1, 6, 'Double Stool', 'A practical double stool, perfect for kitchens or bars. Features sturdy construction and a comfortable seating surface.', 80.00, 'assets/img/categories/furnitures/double-stool.jpg', '2025-09-05 13:21:42', 0),
(46, 6, 1, 6, 'Living Room Set', 'A complete living room set that includes sofa, chairs, and tables. Designed to create a cohesive and stylish look in your living space.', 750.00, 'assets/img/categories/furnitures/living-room-set.jpg', '2025-09-05 13:21:42', 0),
(47, 7, 1, 7, 'Luxury Bed', 'An elegant luxury bed designed for a comfortable night\'s sleep. Features premium materials and exquisite craftsmanship.', 1200.00, 'assets/img/categories/furnitures/luxury-bed.jpg', '2025-09-05 13:21:42', 0),
(48, 7, 1, 7, 'Luxury Dining Table', 'A sophisticated dining table perfect for dinner parties. Crafted from high-quality wood with a beautiful finish that enhances any dining room.', 2000.00, 'assets/img/categories/furnitures/luxury-dining-exquisite-boulle-marquetry-work.jpg', '2025-09-05 13:21:42', 0),
(49, 7, 1, 7, 'Luxury Living Room Belvedere', 'A premium living room set with elegant design and comfort. Combines style with functionality for the ultimate living experience.', 1800.00, 'assets/img/categories/furnitures/luxury-living-room-belvedere.jpg', '2025-09-05 13:21:42', 0),
(50, 7, 1, 7, 'Modern Drawer Chest', 'A contemporary drawer chest with ample storage space. Features a sleek design that complements modern bedroom decor.', 400.00, 'assets/img/categories/furnitures/modern-drawer-bedroom-chest.jpg', '2025-09-05 13:21:42', 0),
(51, 7, 1, 7, 'Small Table', 'A compact table suitable for small spaces or as a side table. Versatile design that fits in various room settings.', 150.00, 'assets/img/categories/furnitures/small-table.jpg', '2025-09-05 13:21:42', 0),
(52, 8, 2, 8, 'Black Bag', 'A stylish black bag suitable for both casual and formal occasions. Features multiple compartments for organization.', 50.00, 'assets/img/categories/clothing/black-bag.jpg', '2025-09-05 13:21:42', 0),
(53, 8, 2, 8, 'Black Dress (Front)', 'An elegant black dress with a flattering front design. Perfect for special events and formal occasions.', 120.00, 'assets/img/categories/clothing/black-dress-front.jpg', '2025-09-05 13:21:42', 0),
(54, 8, 2, 8, 'Black Dress', 'A classic black dress perfect for any formal event. Made from high-quality fabric with a comfortable fit.', 115.00, 'assets/img/categories/clothing/black-dress.jpg', '2025-09-05 13:21:42', 0),
(55, 8, 2, 8, 'Blue Shirt', 'A versatile blue shirt suitable for both casual and business wear. Made from breathable fabric for all-day comfort.', 40.00, 'assets/img/categories/clothing/blue-shirt.jpg', '2025-09-05 13:21:42', 0),
(56, 8, 2, 8, 'Brown Shoe', 'Durable brown shoes that combine style and comfort. Features quality craftsmanship and a timeless design.', 70.00, 'assets/img/categories/clothing/brown-shoe.jpg', '2025-09-05 13:21:42', 0),
(57, 9, 2, 9, 'Female Green Coat', 'A warm and stylish green coat for women. Perfect for cold weather while maintaining a fashionable look.', 90.00, 'assets/img/categories/clothing/female-green-coat.jpg', '2025-09-05 13:21:42', 0),
(58, 9, 2, 9, 'Female Green Hoodie', 'A comfortable green hoodie for casual wear. Made from soft material with a relaxed fit.', 85.00, 'assets/img/categories/clothing/female-green-woodie.jpg', '2025-09-05 13:21:42', 0),
(59, 9, 2, 9, 'Female Red Hoodie', 'A cozy red hoodie perfect for cooler days. Features a front pocket and adjustable hood.', 88.00, 'assets/img/categories/clothing/female-red-hoodie.jpg', '2025-09-05 13:21:42', 0),
(60, 9, 2, 9, 'Gray Sweat Pant', 'Comfortable gray sweatpants for lounging or exercise. Made from soft, breathable fabric.', 45.00, 'assets/img/categories/clothing/gray-swaet-pant.jpg', '2025-09-05 13:21:42', 0),
(61, 9, 2, 9, 'Gray T-shirt', 'A basic gray t-shirt made from quality materials. Versatile piece that pairs well with any outfit.', 35.00, 'assets/img/categories/clothing/gray-tshirt.jpg', '2025-09-05 13:21:42', 0),
(62, 1, 2, NULL, 'Black & Cream Slim Fit Suit', 'Black and cream slim fit suit made with elegance', 780.00, 'assets/img/categories/clothing/68c4ab0827bbc.jpg', '2025-09-13 04:21:44', 0);

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `description`) VALUES
(1, 'admin', 'Administrator with full access'),
(2, 'super admin', 'Full access to all features'),
(3, 'partner', 'Partner role with specific access'),
(4, 'agent', 'Lead handler/communication agent'),
(5, 'customer', 'End customer with limited access'),
(6, 'manager', 'Can manage users and view reports'),
(7, 'editor', 'Can edit content but has limited access to settings'),
(8, 'viewer', 'Read-only access to view content and reports');

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_type` enum('partners','agents') NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `role_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`id`, `user_type`, `user_id`, `role_id`) VALUES
(1, 'partners', 1, 1),
(2, 'partners', 2, 2),
(3, 'partners', 3, 3),
(4, 'partners', 1, 1),
(5, 'partners', 1, 2),
(6, 'partners', 1, 3),
(7, 'partners', 1, 4),
(8, 'partners', 1, 5),
(9, 'partners', 1, 6),
(10, 'partners', 1, 7),
(11, 'partners', 1, 8);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_activity`
--
ALTER TABLE `admin_activity`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `admin_login_attempts`
--
ALTER TABLE `admin_login_attempts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `admin_roles`
--
ALTER TABLE `admin_roles`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `agents`
--
ALTER TABLE `agents`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `agent_contacts`
--
ALTER TABLE `agent_contacts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `api_keys`
--
ALTER TABLE `api_keys`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `api_key` (`api_key`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `commissions`
--
ALTER TABLE `commissions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `commission_logs`
--
ALTER TABLE `commission_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `email_settings`
--
ALTER TABLE `email_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `email_templates`
--
ALTER TABLE `email_templates`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `integrations`
--
ALTER TABLE `integrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `leads`
--
ALTER TABLE `leads`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `order_logs`
--
ALTER TABLE `order_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `partners`
--
ALTER TABLE `partners`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `partner_activity`
--
ALTER TABLE `partner_activity`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `partner_categories`
--
ALTER TABLE `partner_categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `partner_preferences`
--
ALTER TABLE `partner_preferences`
  ADD PRIMARY KEY (`partner_id`);

--
-- Indexes for table `partner_subcategories`
--
ALTER TABLE `partner_subcategories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_activity`
--
ALTER TABLE `admin_activity`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `admin_login_attempts`
--
ALTER TABLE `admin_login_attempts`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `admin_roles`
--
ALTER TABLE `admin_roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `agents`
--
ALTER TABLE `agents`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `agent_contacts`
--
ALTER TABLE `agent_contacts`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `api_keys`
--
ALTER TABLE `api_keys`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `commissions`
--
ALTER TABLE `commissions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `commission_logs`
--
ALTER TABLE `commission_logs`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `email_settings`
--
ALTER TABLE `email_settings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `email_templates`
--
ALTER TABLE `email_templates`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `integrations`
--
ALTER TABLE `integrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `leads`
--
ALTER TABLE `leads`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_logs`
--
ALTER TABLE `order_logs`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_status_history`
--
ALTER TABLE `order_status_history`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `partners`
--
ALTER TABLE `partners`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `partner_activity`
--
ALTER TABLE `partner_activity`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `partner_categories`
--
ALTER TABLE `partner_categories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `partner_subcategories`
--
ALTER TABLE `partner_subcategories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `user_roles`
--
ALTER TABLE `user_roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;
--
-- Database: `partners_market_ja`
--
CREATE DATABASE IF NOT EXISTS `partners_market_ja` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `partners_market_ja`;
--
-- Database: `phpmyadmin`
--
CREATE DATABASE IF NOT EXISTS `phpmyadmin` DEFAULT CHARACTER SET utf8 COLLATE utf8_bin;
USE `phpmyadmin`;

-- --------------------------------------------------------

--
-- Table structure for table `pma__bookmark`
--

CREATE TABLE `pma__bookmark` (
  `id` int(11) NOT NULL,
  `dbase` varchar(255) NOT NULL DEFAULT '',
  `user` varchar(255) NOT NULL DEFAULT '',
  `label` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '',
  `query` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Bookmarks';

-- --------------------------------------------------------

--
-- Table structure for table `pma__central_columns`
--

CREATE TABLE `pma__central_columns` (
  `db_name` varchar(64) NOT NULL,
  `col_name` varchar(64) NOT NULL,
  `col_type` varchar(64) NOT NULL,
  `col_length` text DEFAULT NULL,
  `col_collation` varchar(64) NOT NULL,
  `col_isNull` tinyint(1) NOT NULL,
  `col_extra` varchar(255) DEFAULT '',
  `col_default` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Central list of columns';

-- --------------------------------------------------------

--
-- Table structure for table `pma__column_info`
--

CREATE TABLE `pma__column_info` (
  `id` int(5) UNSIGNED NOT NULL,
  `db_name` varchar(64) NOT NULL DEFAULT '',
  `table_name` varchar(64) NOT NULL DEFAULT '',
  `column_name` varchar(64) NOT NULL DEFAULT '',
  `comment` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '',
  `mimetype` varchar(255) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT '',
  `transformation` varchar(255) NOT NULL DEFAULT '',
  `transformation_options` varchar(255) NOT NULL DEFAULT '',
  `input_transformation` varchar(255) NOT NULL DEFAULT '',
  `input_transformation_options` varchar(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Column information for phpMyAdmin';

-- --------------------------------------------------------

--
-- Table structure for table `pma__designer_settings`
--

CREATE TABLE `pma__designer_settings` (
  `username` varchar(64) NOT NULL,
  `settings_data` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Settings related to Designer';

-- --------------------------------------------------------

--
-- Table structure for table `pma__export_templates`
--

CREATE TABLE `pma__export_templates` (
  `id` int(5) UNSIGNED NOT NULL,
  `username` varchar(64) NOT NULL,
  `export_type` varchar(10) NOT NULL,
  `template_name` varchar(64) NOT NULL,
  `template_data` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Saved export templates';

--
-- Dumping data for table `pma__export_templates`
--

INSERT INTO `pma__export_templates` (`id`, `username`, `export_type`, `template_name`, `template_data`) VALUES
(2, 'root', 'database', 'elestats', '{\"quick_or_custom\":\"quick\",\"what\":\"sql\",\"structure_or_data_forced\":\"0\",\"table_select[]\":[\"activity_log\",\"buildings\",\"cache\",\"cache_locks\",\"customer_buildings\",\"documents\",\"events\",\"failed_jobs\",\"faults\",\"feedback\",\"images\",\"installations\",\"inventory\",\"invoices\",\"invoice_items\",\"jobs\",\"job_batches\",\"locations\",\"machine_numbers\",\"migrations\",\"model_has_roles\",\"notifications\",\"pending_parts\",\"permissions\",\"quotes\",\"quote_items\",\"roles\",\"role_has_permissions\",\"service_numbers\",\"service_orders\",\"sessions\",\"suppliers\",\"tools\",\"users\"],\"table_structure[]\":[\"activity_log\",\"buildings\",\"cache\",\"cache_locks\",\"customer_buildings\",\"documents\",\"events\",\"failed_jobs\",\"faults\",\"feedback\",\"images\",\"installations\",\"inventory\",\"invoices\",\"invoice_items\",\"jobs\",\"job_batches\",\"locations\",\"machine_numbers\",\"migrations\",\"model_has_roles\",\"notifications\",\"pending_parts\",\"permissions\",\"quotes\",\"quote_items\",\"roles\",\"role_has_permissions\",\"service_numbers\",\"service_orders\",\"sessions\",\"suppliers\",\"tools\",\"users\"],\"table_data[]\":[\"activity_log\",\"buildings\",\"cache\",\"cache_locks\",\"customer_buildings\",\"documents\",\"events\",\"failed_jobs\",\"faults\",\"feedback\",\"images\",\"installations\",\"inventory\",\"invoices\",\"invoice_items\",\"jobs\",\"job_batches\",\"locations\",\"machine_numbers\",\"migrations\",\"model_has_roles\",\"notifications\",\"pending_parts\",\"permissions\",\"quotes\",\"quote_items\",\"roles\",\"role_has_permissions\",\"service_numbers\",\"service_orders\",\"sessions\",\"suppliers\",\"tools\",\"users\"],\"aliases_new\":\"\",\"output_format\":\"sendit\",\"filename_template\":\"@DATABASE@\",\"remember_template\":\"on\",\"charset\":\"utf-8\",\"compression\":\"none\",\"maxsize\":\"\",\"codegen_structure_or_data\":\"data\",\"codegen_format\":\"0\",\"csv_separator\":\",\",\"csv_enclosed\":\"\\\"\",\"csv_escaped\":\"\\\"\",\"csv_terminated\":\"AUTO\",\"csv_null\":\"NULL\",\"csv_columns\":\"something\",\"csv_structure_or_data\":\"data\",\"excel_null\":\"NULL\",\"excel_columns\":\"something\",\"excel_edition\":\"win\",\"excel_structure_or_data\":\"data\",\"json_structure_or_data\":\"data\",\"json_unicode\":\"something\",\"latex_caption\":\"something\",\"latex_structure_or_data\":\"structure_and_data\",\"latex_structure_caption\":\"Structure of table @TABLE@\",\"latex_structure_continued_caption\":\"Structure of table @TABLE@ (continued)\",\"latex_structure_label\":\"tab:@TABLE@-structure\",\"latex_relation\":\"something\",\"latex_comments\":\"something\",\"latex_mime\":\"something\",\"latex_columns\":\"something\",\"latex_data_caption\":\"Content of table @TABLE@\",\"latex_data_continued_caption\":\"Content of table @TABLE@ (continued)\",\"latex_data_label\":\"tab:@TABLE@-data\",\"latex_null\":\"\\\\textit{NULL}\",\"mediawiki_structure_or_data\":\"structure_and_data\",\"mediawiki_caption\":\"something\",\"mediawiki_headers\":\"something\",\"htmlword_structure_or_data\":\"structure_and_data\",\"htmlword_null\":\"NULL\",\"ods_null\":\"NULL\",\"ods_structure_or_data\":\"data\",\"odt_structure_or_data\":\"structure_and_data\",\"odt_relation\":\"something\",\"odt_comments\":\"something\",\"odt_mime\":\"something\",\"odt_columns\":\"something\",\"odt_null\":\"NULL\",\"pdf_report_title\":\"\",\"pdf_structure_or_data\":\"structure_and_data\",\"phparray_structure_or_data\":\"data\",\"sql_include_comments\":\"something\",\"sql_header_comment\":\"\",\"sql_use_transaction\":\"something\",\"sql_compatibility\":\"NONE\",\"sql_structure_or_data\":\"structure_and_data\",\"sql_create_table\":\"something\",\"sql_auto_increment\":\"something\",\"sql_create_view\":\"something\",\"sql_procedure_function\":\"something\",\"sql_create_trigger\":\"something\",\"sql_backquotes\":\"something\",\"sql_type\":\"INSERT\",\"sql_insert_syntax\":\"both\",\"sql_max_query_size\":\"50000\",\"sql_hex_for_binary\":\"something\",\"sql_utc_time\":\"something\",\"texytext_structure_or_data\":\"structure_and_data\",\"texytext_null\":\"NULL\",\"xml_structure_or_data\":\"data\",\"xml_export_events\":\"something\",\"xml_export_functions\":\"something\",\"xml_export_procedures\":\"something\",\"xml_export_tables\":\"something\",\"xml_export_triggers\":\"something\",\"xml_export_views\":\"something\",\"xml_export_contents\":\"something\",\"yaml_structure_or_data\":\"data\",\"\":null,\"lock_tables\":null,\"as_separate_files\":null,\"csv_removeCRLF\":null,\"excel_removeCRLF\":null,\"json_pretty_print\":null,\"htmlword_columns\":null,\"ods_columns\":null,\"sql_dates\":null,\"sql_relation\":null,\"sql_mime\":null,\"sql_disable_fk\":null,\"sql_views_as_tables\":null,\"sql_metadata\":null,\"sql_create_database\":null,\"sql_drop_table\":null,\"sql_if_not_exists\":null,\"sql_simple_view_export\":null,\"sql_view_current_user\":null,\"sql_or_replace_view\":null,\"sql_truncate\":null,\"sql_delayed\":null,\"sql_ignore\":null,\"texytext_columns\":null}'),
(3, 'root', 'database', 'partners_market', '{\"quick_or_custom\":\"quick\",\"what\":\"sql\",\"structure_or_data_forced\":\"0\",\"table_select[]\":[\"admin_activity\",\"admin_login_attempts\",\"admin_roles\",\"admin_users\",\"agents\",\"agent_contacts\",\"categories\",\"commissions\",\"commission_logs\",\"leads\",\"login_attempts\",\"messages\",\"orders\",\"order_logs\",\"order_status_history\",\"partners\",\"partner_activity\",\"partner_categories\",\"partner_preferences\",\"password_resets\",\"products\",\"roles\",\"settings\",\"system_settings\",\"user_roles\"],\"table_structure[]\":[\"admin_activity\",\"admin_login_attempts\",\"admin_roles\",\"admin_users\",\"agents\",\"agent_contacts\",\"categories\",\"commissions\",\"commission_logs\",\"leads\",\"login_attempts\",\"messages\",\"orders\",\"order_logs\",\"order_status_history\",\"partners\",\"partner_activity\",\"partner_categories\",\"partner_preferences\",\"password_resets\",\"products\",\"roles\",\"settings\",\"system_settings\",\"user_roles\"],\"table_data[]\":[\"admin_activity\",\"admin_login_attempts\",\"admin_roles\",\"admin_users\",\"agents\",\"agent_contacts\",\"categories\",\"commissions\",\"commission_logs\",\"leads\",\"login_attempts\",\"messages\",\"orders\",\"order_logs\",\"order_status_history\",\"partners\",\"partner_activity\",\"partner_categories\",\"partner_preferences\",\"password_resets\",\"products\",\"roles\",\"settings\",\"system_settings\",\"user_roles\"],\"aliases_new\":\"\",\"output_format\":\"sendit\",\"filename_template\":\"@DATABASE@\",\"remember_template\":\"on\",\"charset\":\"utf-8\",\"compression\":\"none\",\"maxsize\":\"\",\"codegen_structure_or_data\":\"data\",\"codegen_format\":\"0\",\"csv_separator\":\",\",\"csv_enclosed\":\"\\\"\",\"csv_escaped\":\"\\\"\",\"csv_terminated\":\"AUTO\",\"csv_null\":\"NULL\",\"csv_columns\":\"something\",\"csv_structure_or_data\":\"data\",\"excel_null\":\"NULL\",\"excel_columns\":\"something\",\"excel_edition\":\"win\",\"excel_structure_or_data\":\"data\",\"json_structure_or_data\":\"data\",\"json_unicode\":\"something\",\"latex_caption\":\"something\",\"latex_structure_or_data\":\"structure_and_data\",\"latex_structure_caption\":\"Structure of table @TABLE@\",\"latex_structure_continued_caption\":\"Structure of table @TABLE@ (continued)\",\"latex_structure_label\":\"tab:@TABLE@-structure\",\"latex_relation\":\"something\",\"latex_comments\":\"something\",\"latex_mime\":\"something\",\"latex_columns\":\"something\",\"latex_data_caption\":\"Content of table @TABLE@\",\"latex_data_continued_caption\":\"Content of table @TABLE@ (continued)\",\"latex_data_label\":\"tab:@TABLE@-data\",\"latex_null\":\"\\\\textit{NULL}\",\"mediawiki_structure_or_data\":\"structure_and_data\",\"mediawiki_caption\":\"something\",\"mediawiki_headers\":\"something\",\"htmlword_structure_or_data\":\"structure_and_data\",\"htmlword_null\":\"NULL\",\"ods_null\":\"NULL\",\"ods_structure_or_data\":\"data\",\"odt_structure_or_data\":\"structure_and_data\",\"odt_relation\":\"something\",\"odt_comments\":\"something\",\"odt_mime\":\"something\",\"odt_columns\":\"something\",\"odt_null\":\"NULL\",\"pdf_report_title\":\"\",\"pdf_structure_or_data\":\"structure_and_data\",\"phparray_structure_or_data\":\"data\",\"sql_include_comments\":\"something\",\"sql_header_comment\":\"\",\"sql_use_transaction\":\"something\",\"sql_compatibility\":\"NONE\",\"sql_structure_or_data\":\"structure_and_data\",\"sql_create_table\":\"something\",\"sql_auto_increment\":\"something\",\"sql_create_view\":\"something\",\"sql_procedure_function\":\"something\",\"sql_create_trigger\":\"something\",\"sql_backquotes\":\"something\",\"sql_type\":\"INSERT\",\"sql_insert_syntax\":\"both\",\"sql_max_query_size\":\"50000\",\"sql_hex_for_binary\":\"something\",\"sql_utc_time\":\"something\",\"texytext_structure_or_data\":\"structure_and_data\",\"texytext_null\":\"NULL\",\"xml_structure_or_data\":\"data\",\"xml_export_events\":\"something\",\"xml_export_functions\":\"something\",\"xml_export_procedures\":\"something\",\"xml_export_tables\":\"something\",\"xml_export_triggers\":\"something\",\"xml_export_views\":\"something\",\"xml_export_contents\":\"something\",\"yaml_structure_or_data\":\"data\",\"\":null,\"lock_tables\":null,\"as_separate_files\":null,\"csv_removeCRLF\":null,\"excel_removeCRLF\":null,\"json_pretty_print\":null,\"htmlword_columns\":null,\"ods_columns\":null,\"sql_dates\":null,\"sql_relation\":null,\"sql_mime\":null,\"sql_disable_fk\":null,\"sql_views_as_tables\":null,\"sql_metadata\":null,\"sql_create_database\":null,\"sql_drop_table\":null,\"sql_if_not_exists\":null,\"sql_simple_view_export\":null,\"sql_view_current_user\":null,\"sql_or_replace_view\":null,\"sql_truncate\":null,\"sql_delayed\":null,\"sql_ignore\":null,\"texytext_columns\":null}'),
(4, 'root', 'server', 'mindful_university', '{\"quick_or_custom\":\"quick\",\"what\":\"sql\",\"db_select[]\":[\"elestats\",\"mindful_university\",\"partners_market\",\"partners_market_ja\",\"phpmyadmin\",\"test\"],\"aliases_new\":\"\",\"output_format\":\"sendit\",\"filename_template\":\"@SERVER@\",\"remember_template\":\"on\",\"charset\":\"utf-8\",\"compression\":\"none\",\"maxsize\":\"\",\"codegen_structure_or_data\":\"data\",\"codegen_format\":\"0\",\"csv_separator\":\",\",\"csv_enclosed\":\"\\\"\",\"csv_escaped\":\"\\\"\",\"csv_terminated\":\"AUTO\",\"csv_null\":\"NULL\",\"csv_columns\":\"something\",\"csv_structure_or_data\":\"data\",\"excel_null\":\"NULL\",\"excel_columns\":\"something\",\"excel_edition\":\"win\",\"excel_structure_or_data\":\"data\",\"json_structure_or_data\":\"data\",\"json_unicode\":\"something\",\"latex_caption\":\"something\",\"latex_structure_or_data\":\"structure_and_data\",\"latex_structure_caption\":\"Structure of table @TABLE@\",\"latex_structure_continued_caption\":\"Structure of table @TABLE@ (continued)\",\"latex_structure_label\":\"tab:@TABLE@-structure\",\"latex_relation\":\"something\",\"latex_comments\":\"something\",\"latex_mime\":\"something\",\"latex_columns\":\"something\",\"latex_data_caption\":\"Content of table @TABLE@\",\"latex_data_continued_caption\":\"Content of table @TABLE@ (continued)\",\"latex_data_label\":\"tab:@TABLE@-data\",\"latex_null\":\"\\\\textit{NULL}\",\"mediawiki_structure_or_data\":\"data\",\"mediawiki_caption\":\"something\",\"mediawiki_headers\":\"something\",\"htmlword_structure_or_data\":\"structure_and_data\",\"htmlword_null\":\"NULL\",\"ods_null\":\"NULL\",\"ods_structure_or_data\":\"data\",\"odt_structure_or_data\":\"structure_and_data\",\"odt_relation\":\"something\",\"odt_comments\":\"something\",\"odt_mime\":\"something\",\"odt_columns\":\"something\",\"odt_null\":\"NULL\",\"pdf_report_title\":\"\",\"pdf_structure_or_data\":\"data\",\"phparray_structure_or_data\":\"data\",\"sql_include_comments\":\"something\",\"sql_header_comment\":\"\",\"sql_use_transaction\":\"something\",\"sql_compatibility\":\"NONE\",\"sql_structure_or_data\":\"structure_and_data\",\"sql_create_table\":\"something\",\"sql_auto_increment\":\"something\",\"sql_create_view\":\"something\",\"sql_create_trigger\":\"something\",\"sql_backquotes\":\"something\",\"sql_type\":\"INSERT\",\"sql_insert_syntax\":\"both\",\"sql_max_query_size\":\"50000\",\"sql_hex_for_binary\":\"something\",\"sql_utc_time\":\"something\",\"texytext_structure_or_data\":\"structure_and_data\",\"texytext_null\":\"NULL\",\"yaml_structure_or_data\":\"data\",\"\":null,\"as_separate_files\":null,\"csv_removeCRLF\":null,\"excel_removeCRLF\":null,\"json_pretty_print\":null,\"htmlword_columns\":null,\"ods_columns\":null,\"sql_dates\":null,\"sql_relation\":null,\"sql_mime\":null,\"sql_disable_fk\":null,\"sql_views_as_tables\":null,\"sql_metadata\":null,\"sql_drop_database\":null,\"sql_drop_table\":null,\"sql_if_not_exists\":null,\"sql_simple_view_export\":null,\"sql_view_current_user\":null,\"sql_or_replace_view\":null,\"sql_procedure_function\":null,\"sql_truncate\":null,\"sql_delayed\":null,\"sql_ignore\":null,\"texytext_columns\":null}');

-- --------------------------------------------------------

--
-- Table structure for table `pma__favorite`
--

CREATE TABLE `pma__favorite` (
  `username` varchar(64) NOT NULL,
  `tables` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Favorite tables';

--
-- Dumping data for table `pma__favorite`
--

INSERT INTO `pma__favorite` (`username`, `tables`) VALUES
('root', '[]');

-- --------------------------------------------------------

--
-- Table structure for table `pma__history`
--

CREATE TABLE `pma__history` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `username` varchar(64) NOT NULL DEFAULT '',
  `db` varchar(64) NOT NULL DEFAULT '',
  `table` varchar(64) NOT NULL DEFAULT '',
  `timevalue` timestamp NOT NULL DEFAULT current_timestamp(),
  `sqlquery` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='SQL history for phpMyAdmin';

-- --------------------------------------------------------

--
-- Table structure for table `pma__navigationhiding`
--

CREATE TABLE `pma__navigationhiding` (
  `username` varchar(64) NOT NULL,
  `item_name` varchar(64) NOT NULL,
  `item_type` varchar(64) NOT NULL,
  `db_name` varchar(64) NOT NULL,
  `table_name` varchar(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Hidden items of navigation tree';

-- --------------------------------------------------------

--
-- Table structure for table `pma__pdf_pages`
--

CREATE TABLE `pma__pdf_pages` (
  `db_name` varchar(64) NOT NULL DEFAULT '',
  `page_nr` int(10) UNSIGNED NOT NULL,
  `page_descr` varchar(50) CHARACTER SET utf8 COLLATE utf8_general_ci NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='PDF relation pages for phpMyAdmin';

-- --------------------------------------------------------

--
-- Table structure for table `pma__recent`
--

CREATE TABLE `pma__recent` (
  `username` varchar(64) NOT NULL,
  `tables` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Recently accessed tables';

--
-- Dumping data for table `pma__recent`
--

INSERT INTO `pma__recent` (`username`, `tables`) VALUES
('root', '[{\"db\":\"mastery_university\",\"table\":\"users\"},{\"db\":\"partners_market\",\"table\":\"partners\"},{\"db\":\"elestats\",\"table\":\"users\"},{\"db\":\"elestats\",\"table\":\"role_has_permissions\"},{\"db\":\"elestats\",\"table\":\"model_has_permissions\"},{\"db\":\"elestats\",\"table\":\"roles\"},{\"db\":\"partners_market\",\"table\":\"admin_users\"},{\"db\":\"partners_market\",\"table\":\"products\"},{\"db\":\"partners_market\",\"table\":\"admin_roles\"},{\"db\":\"partners_market\",\"table\":\"agents\"}]');

-- --------------------------------------------------------

--
-- Table structure for table `pma__relation`
--

CREATE TABLE `pma__relation` (
  `master_db` varchar(64) NOT NULL DEFAULT '',
  `master_table` varchar(64) NOT NULL DEFAULT '',
  `master_field` varchar(64) NOT NULL DEFAULT '',
  `foreign_db` varchar(64) NOT NULL DEFAULT '',
  `foreign_table` varchar(64) NOT NULL DEFAULT '',
  `foreign_field` varchar(64) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Relation table';

-- --------------------------------------------------------

--
-- Table structure for table `pma__savedsearches`
--

CREATE TABLE `pma__savedsearches` (
  `id` int(5) UNSIGNED NOT NULL,
  `username` varchar(64) NOT NULL DEFAULT '',
  `db_name` varchar(64) NOT NULL DEFAULT '',
  `search_name` varchar(64) NOT NULL DEFAULT '',
  `search_data` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Saved searches';

-- --------------------------------------------------------

--
-- Table structure for table `pma__table_coords`
--

CREATE TABLE `pma__table_coords` (
  `db_name` varchar(64) NOT NULL DEFAULT '',
  `table_name` varchar(64) NOT NULL DEFAULT '',
  `pdf_page_number` int(11) NOT NULL DEFAULT 0,
  `x` float UNSIGNED NOT NULL DEFAULT 0,
  `y` float UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Table coordinates for phpMyAdmin PDF output';

-- --------------------------------------------------------

--
-- Table structure for table `pma__table_info`
--

CREATE TABLE `pma__table_info` (
  `db_name` varchar(64) NOT NULL DEFAULT '',
  `table_name` varchar(64) NOT NULL DEFAULT '',
  `display_field` varchar(64) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Table information for phpMyAdmin';

-- --------------------------------------------------------

--
-- Table structure for table `pma__table_uiprefs`
--

CREATE TABLE `pma__table_uiprefs` (
  `username` varchar(64) NOT NULL,
  `db_name` varchar(64) NOT NULL,
  `table_name` varchar(64) NOT NULL,
  `prefs` text NOT NULL,
  `last_update` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Tables'' UI preferences';

--
-- Dumping data for table `pma__table_uiprefs`
--

INSERT INTO `pma__table_uiprefs` (`username`, `db_name`, `table_name`, `prefs`, `last_update`) VALUES
('root', 'partners_market', 'admin_users', '{\"CREATE_TIME\":\"2025-09-20 09:38:14\",\"sorted_col\":\"`id` ASC\"}', '2026-03-08 02:20:42');

-- --------------------------------------------------------

--
-- Table structure for table `pma__tracking`
--

CREATE TABLE `pma__tracking` (
  `db_name` varchar(64) NOT NULL,
  `table_name` varchar(64) NOT NULL,
  `version` int(10) UNSIGNED NOT NULL,
  `date_created` datetime NOT NULL,
  `date_updated` datetime NOT NULL,
  `schema_snapshot` text NOT NULL,
  `schema_sql` text DEFAULT NULL,
  `data_sql` longtext DEFAULT NULL,
  `tracking` set('UPDATE','REPLACE','INSERT','DELETE','TRUNCATE','CREATE DATABASE','ALTER DATABASE','DROP DATABASE','CREATE TABLE','ALTER TABLE','RENAME TABLE','DROP TABLE','CREATE INDEX','DROP INDEX','CREATE VIEW','ALTER VIEW','DROP VIEW') DEFAULT NULL,
  `tracking_active` int(1) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Database changes tracking for phpMyAdmin';

-- --------------------------------------------------------

--
-- Table structure for table `pma__userconfig`
--

CREATE TABLE `pma__userconfig` (
  `username` varchar(64) NOT NULL,
  `timevalue` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `config_data` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='User preferences storage for phpMyAdmin';

--
-- Dumping data for table `pma__userconfig`
--

INSERT INTO `pma__userconfig` (`username`, `timevalue`, `config_data`) VALUES
('root', '2026-11-18 22:19:33', '{\"lang\":\"en_GB\",\"Console\\/Mode\":\"collapse\",\"NavigationWidth\":0}');

-- --------------------------------------------------------

--
-- Table structure for table `pma__usergroups`
--

CREATE TABLE `pma__usergroups` (
  `usergroup` varchar(64) NOT NULL,
  `tab` varchar(64) NOT NULL,
  `allowed` enum('Y','N') NOT NULL DEFAULT 'N'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='User groups with configured menu items';

-- --------------------------------------------------------

--
-- Table structure for table `pma__users`
--

CREATE TABLE `pma__users` (
  `username` varchar(64) NOT NULL,
  `usergroup` varchar(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_bin COMMENT='Users and their assignments to user groups';

--
-- Indexes for dumped tables
--

--
-- Indexes for table `pma__bookmark`
--
ALTER TABLE `pma__bookmark`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pma__central_columns`
--
ALTER TABLE `pma__central_columns`
  ADD PRIMARY KEY (`db_name`,`col_name`);

--
-- Indexes for table `pma__column_info`
--
ALTER TABLE `pma__column_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `db_name` (`db_name`,`table_name`,`column_name`);

--
-- Indexes for table `pma__designer_settings`
--
ALTER TABLE `pma__designer_settings`
  ADD PRIMARY KEY (`username`);

--
-- Indexes for table `pma__export_templates`
--
ALTER TABLE `pma__export_templates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `u_user_type_template` (`username`,`export_type`,`template_name`);

--
-- Indexes for table `pma__favorite`
--
ALTER TABLE `pma__favorite`
  ADD PRIMARY KEY (`username`);

--
-- Indexes for table `pma__history`
--
ALTER TABLE `pma__history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `username` (`username`,`db`,`table`,`timevalue`);

--
-- Indexes for table `pma__navigationhiding`
--
ALTER TABLE `pma__navigationhiding`
  ADD PRIMARY KEY (`username`,`item_name`,`item_type`,`db_name`,`table_name`);

--
-- Indexes for table `pma__pdf_pages`
--
ALTER TABLE `pma__pdf_pages`
  ADD PRIMARY KEY (`page_nr`),
  ADD KEY `db_name` (`db_name`);

--
-- Indexes for table `pma__recent`
--
ALTER TABLE `pma__recent`
  ADD PRIMARY KEY (`username`);

--
-- Indexes for table `pma__relation`
--
ALTER TABLE `pma__relation`
  ADD PRIMARY KEY (`master_db`,`master_table`,`master_field`),
  ADD KEY `foreign_field` (`foreign_db`,`foreign_table`);

--
-- Indexes for table `pma__savedsearches`
--
ALTER TABLE `pma__savedsearches`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `u_savedsearches_username_dbname` (`username`,`db_name`,`search_name`);

--
-- Indexes for table `pma__table_coords`
--
ALTER TABLE `pma__table_coords`
  ADD PRIMARY KEY (`db_name`,`table_name`,`pdf_page_number`);

--
-- Indexes for table `pma__table_info`
--
ALTER TABLE `pma__table_info`
  ADD PRIMARY KEY (`db_name`,`table_name`);

--
-- Indexes for table `pma__table_uiprefs`
--
ALTER TABLE `pma__table_uiprefs`
  ADD PRIMARY KEY (`username`,`db_name`,`table_name`);

--
-- Indexes for table `pma__tracking`
--
ALTER TABLE `pma__tracking`
  ADD PRIMARY KEY (`db_name`,`table_name`,`version`);

--
-- Indexes for table `pma__userconfig`
--
ALTER TABLE `pma__userconfig`
  ADD PRIMARY KEY (`username`);

--
-- Indexes for table `pma__usergroups`
--
ALTER TABLE `pma__usergroups`
  ADD PRIMARY KEY (`usergroup`,`tab`,`allowed`);

--
-- Indexes for table `pma__users`
--
ALTER TABLE `pma__users`
  ADD PRIMARY KEY (`username`,`usergroup`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `pma__bookmark`
--
ALTER TABLE `pma__bookmark`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pma__column_info`
--
ALTER TABLE `pma__column_info`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pma__export_templates`
--
ALTER TABLE `pma__export_templates`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `pma__history`
--
ALTER TABLE `pma__history`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pma__pdf_pages`
--
ALTER TABLE `pma__pdf_pages`
  MODIFY `page_nr` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pma__savedsearches`
--
ALTER TABLE `pma__savedsearches`
  MODIFY `id` int(5) UNSIGNED NOT NULL AUTO_INCREMENT;
--
-- Database: `test`
--
CREATE DATABASE IF NOT EXISTS `test` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `test`;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
