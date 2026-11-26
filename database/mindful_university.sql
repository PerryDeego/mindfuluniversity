-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Nov 24, 2026 at 02:46 PM
-- Server version: 8.0.46-37
-- PHP Version: 8.4.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `dfcijhmy_mindful_university`
--

-- --------------------------------------------------------

--
-- Table structure for table `academic_terms`
--

CREATE TABLE `academic_terms` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `registration_opens_at` datetime DEFAULT NULL,
  `registration_closes_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `academic_terms`
--

INSERT INTO `academic_terms` (`id`, `tenant_id`, `name`, `start_date`, `end_date`, `registration_opens_at`, `registration_closes_at`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 'Fall 2027', '2027-01-04', '2027-06-25', '2026-12-01 08:31:00', '2027-02-26 18:31:00', 1, '2026-11-21 17:32:16', '2026-11-21 17:32:16');

-- --------------------------------------------------------

--
-- Table structure for table `assignments`
--

CREATE TABLE `assignments` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `course_section_id` bigint UNSIGNED NOT NULL,
  `created_by` bigint UNSIGNED NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `due_at` datetime DEFAULT NULL,
  `points_possible` decimal(7,2) NOT NULL DEFAULT '100.00',
  `weight_percent` decimal(5,2) NOT NULL DEFAULT '100.00',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `assignment_submissions`
--

CREATE TABLE `assignment_submissions` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `assignment_id` bigint UNSIGNED NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `response` text COLLATE utf8mb4_unicode_ci,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `score` decimal(7,2) DEFAULT NULL,
  `teacher_feedback` text COLLATE utf8mb4_unicode_ci,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('mindful-university-cache-38c568dfc3b8cd2ef3fd7ff75dc59f6b', 'i:1;', 1795387753),
('mindful-university-cache-38c568dfc3b8cd2ef3fd7ff75dc59f6b:timer', 'i:1795387753;', 1795387753),
('mindful-university-cache-f5851bd5c9c64c3f17e0d1807dbab2cd', 'i:1;', 1795377305),
('mindful-university-cache-f5851bd5c9c64c3f17e0d1807dbab2cd:timer', 'i:1795377305;', 1795377305);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `campus_posts`
--

CREATE TABLE `campus_posts` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `created_by` bigint UNSIGNED NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'announcement',
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `starts_at` datetime DEFAULT NULL,
  `ends_at` datetime DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `course_id` int UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `course_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacher_id` int NOT NULL,
  `credit_hours` decimal(5,2) NOT NULL DEFAULT '3.00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_modules`
--

CREATE TABLE `course_modules` (
  `id` bigint UNSIGNED NOT NULL,
  `course_id` int UNSIGNED NOT NULL,
  `title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `position` int UNSIGNED NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_prerequisites`
--

CREATE TABLE `course_prerequisites` (
  `course_id` int UNSIGNED NOT NULL,
  `prerequisite_course_id` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_resources`
--

CREATE TABLE `course_resources` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `course_section_id` bigint UNSIGNED NOT NULL,
  `uploaded_by` bigint UNSIGNED NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'study guide',
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `external_url` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `course_sections`
--

CREATE TABLE `course_sections` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `course_id` int UNSIGNED NOT NULL,
  `academic_term_id` bigint UNSIGNED NOT NULL,
  `teacher_id` int UNSIGNED NOT NULL,
  `section_name` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `delivery_mode` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_person',
  `schedule_days` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `meeting_url` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `max_capacity` int UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `room_number` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exam_dates` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin
) ;

--
-- Dumping data for table `course_sections`
--

INSERT INTO `course_sections` (`id`, `tenant_id`, `course_id`, `academic_term_id`, `teacher_id`, `section_name`, `delivery_mode`, `schedule_days`, `start_time`, `end_time`, `meeting_url`, `max_capacity`, `created_at`, `updated_at`, `room_number`, `exam_dates`) VALUES
(1, 1, 2, 1, 3, NULL, 'in_person', '[\"mon\",\"wed\",\"thu\"]', '08:32:00', '11:32:00', NULL, 30, '2026-11-21 17:33:19', '2026-11-21 17:33:19', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `enrollment_id` int UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int NOT NULL,
  `course_id` int NOT NULL,
  `enrollment_status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `enrollment_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `course_section_id` bigint UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `grade_comment_banks`
--

CREATE TABLE `grade_comment_banks` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `created_by` bigint UNSIGNED NOT NULL,
  `title` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint UNSIGNED NOT NULL,
  `reserved_at` int UNSIGNED DEFAULT NULL,
  `available_at` int UNSIGNED NOT NULL,
  `created_at` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lessons`
--

CREATE TABLE `lessons` (
  `id` bigint UNSIGNED NOT NULL,
  `course_module_id` bigint UNSIGNED NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lesson_type` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_url` varchar(2048) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci,
  `duration_minutes` smallint UNSIGNED DEFAULT NULL,
  `position` int UNSIGNED NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lesson_progress`
--

CREATE TABLE `lesson_progress` (
  `id` bigint UNSIGNED NOT NULL,
  `student_id` int NOT NULL,
  `lesson_id` bigint UNSIGNED NOT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `watch_seconds` int UNSIGNED NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int UNSIGNED NOT NULL,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL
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
(17, '2026_11_18_233100_create_course_learning_content', 5),
(18, '2026_11_21_080000_create_student_services', 6),
(19, '2026_11_21_171414_add_tenant_id_to_reports_table', 7),
(20, '2026_11_21_171824_add_is_active_to_users_table', 7),
(21, '2026_11_22_000000_add_student_tuition_permissions', 8),
(22, '2026_11_22_010000_grant_student_academic_view_to_teachers', 9),
(23, '2026_11_22_020000_add_school_address_fields', 10),
(24, '2026_11_22_030000_sync_system_role_permissions', 11),
(25, '2026_11_22_040000_create_student_service_modules', 12),
(26, '2026_11_22_050000_link_role_profiles', 13);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('0D7vN25TsbTf5fR2Nl0vbjHSCYxGclpEWCbI8J9k', NULL, '104.28.213.128', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:137.0) Gecko/20100101 Firefox/137.0', 'eyJfdG9rZW4iOiJzUjVEQ1VndDhNakdpbUtQNDVreWlIQmc5QXVRMDhXaVN2WGdWQnFWIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795530712),
('192tvVvAYEiAdrL8JLY7Baepa2JyJExRfBLYaxO7', NULL, '8.230.119.86', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJGWE51VzlaOGlwcUNkMld6cDhTR1oxSkZ2RHNTVHYycEVYdmVXa1lPIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795455084),
('19bMmbwlVSyQOe7bNNMy2hAmgenyyxaMVI0bRhQH', NULL, '35.186.183.202', 'Mozilla/5.0 (compatible; CMS-Checker/1.0; +https://example.com)', 'eyJfdG9rZW4iOiJZYzBxUmI1dGE1TVJncFhaYTM5OUxZbGtLcmJnc0JZMlV1R0NPZUhzIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795521577),
('1Jnizdlg5834sxKnzqgbUDxBGTCjPWPKm3PKTAfK', NULL, '98.94.208.88', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/86.0.4240.193 Safari/537.36', 'eyJfdG9rZW4iOiJjMjFHVUtrY1psT2U5UkJVU0pUcW9DT203SzQ4dGR0TDdzYWJUUzZxIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795457360),
('5y7cl5meJvV1BiwyxosemnC9SmuDyjKLFrTR6fB7', NULL, '89.249.193.132', 'Mozilla/5.0 (ZZ; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJTWnB5VXowaEpaN2tqbEZHcHBIdTVQNWxubGlYVmRkVlgyWXdGUUt1IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795485035),
('8Dn873vFjmmIoQO9oegy653kCe1STtbPRWggbiTe', NULL, '136.124.33.138', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJOVDJXMTNrMjRybW5tcTZFUktQRzY3Uzk4UU5vWXZ5bGh5UEs0VGlnIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795474457),
('8eUPEew7E4TGGLMleRtTQs3aJJZtmE7CT5a42Dkp', NULL, '34.34.233.173', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJIOGRKNE9ya1VBa2duUVdzYUpWWE95NHBQaTV0UG1WeDBNRUlSNmJnIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795459835),
('8JBEF1zhB7blPOKMevQvbsim9I8rsiMZ2JwrZ3yC', NULL, '136.124.34.168', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/66.0.3359.139 Safari/537.36', 'eyJfdG9rZW4iOiI2VmZTVkFKT0xlSkl4MEQzNXBPVFpDb1EwTlFBOG00cDl1Q2MyNm5uIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473267),
('8UgKOKnH9xAU2Lfk0WjgjZSBvF9SJ9Hqlgoln6Vz', NULL, '34.96.46.32', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/11.1 Safari/605.1.15', 'eyJfdG9rZW4iOiIzZlZWZzRIMnhnR0VXZklSYVRRekxEUDdmZ3pVWmhCSlBsVno2UjlsIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473255),
('AmpDLkQ5wCnsBWtMwRm46KyW4n3AAHxqoYhPS9At', NULL, '34.96.46.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJLSGpmY1JhcERmWHVxSGpQbkxqYzlCUlJkTUFaenB1NVl0OEs2WjFsIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473284),
('ap3hl12OfjXOWT3fmv7I2MylLtsQ7jbhynwbhjUb', NULL, '136.124.33.138', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJpUGNUdGRNc2FXTFF5N1hJWWQ4SFdmWkZZYThvdE5TYnNqdG4xNm1lIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795474457),
('aWIg1stNn6Uusv5fQzYPfvl9gBWp6eHhhE04OkSk', NULL, '176.97.114.70', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIySDc0SWhYTUN4Mk1qTkVCTHNIQzQ5UHFMTVp4bjB0Y3dkcHZYWWluIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795498982),
('bDNYLZq6LlwPlaq112SPnD848y67iCg2GOX9lXrE', NULL, '34.34.233.173', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiI5a0FnOFc1ckpLT2xzZE5vR1ljV0dBd3dmUkRtdHZHazNXT1I3RW1oIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795459836),
('bpTIbpcE65r3RCaQ86q96jy7PwykDsEngz4D2gtu', NULL, '34.96.46.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiIzNHJBZzhEU1ZQNjdoT1hwb1BKSmpPMDMwM0p1Rm5WbUVobldCNWE0IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795473284),
('BRNPqzpuPARi850eEK9qW0yVlBoLR6iSUuVJtFXd', NULL, '8.160.122.211', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJ5NWlkVW9kSk9KVGp4alNUblB4TmgwN3ZUdzE4V0VKQnM4dWo0RUxDIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795465895),
('cmUJ7HDt4wG4MBQwtEgNmMrvmemzl4B0PWYhtFkB', NULL, '34.96.44.173', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/11.1 Safari/605.1.15', 'eyJfdG9rZW4iOiJBZERJUmJLSDlzcTdkT3BiTWRSdDd5eFhRVW40WjR5NG80ZXJGVG9zIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795459850),
('cOyZCvX8c9A1uP55uxeMeT44loqMNXKJS24KIEoB', NULL, '35.231.77.103', 'Mozilla/5.0 (compatible; CMS-Checker/1.0; +https://example.com)', 'eyJfdG9rZW4iOiJKZFlDV0xpdmp5NWwxaTdxYTFhMDdsNHVXbXlUd3ZHakNTajR6QmN2IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795523140),
('CzgS1RDlXVJjsa9NPjpkB7qDAo8CYMkb1Pd5ptVj', NULL, '82.108.15.12', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJFZFNSc25QUGwzUHh1cGpXSFlzRHFSdWhTbkIwY3MwOVd6QUlUbGxtIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795472730),
('DF8nHG3ztNnt39osQZ9hQnmPgbGPwwdDInFXGv6l', NULL, '136.124.34.168', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiIwNHhsNGpTeGlPeTF3M2Y3RFQzS2JlR3lUWEtnd2d3ODhJeVpyd0RNIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473267),
('dYlVRWy1IyFrm5AAZMcpGzUJtDZQmm9EjP3OsPwH', NULL, '34.96.46.32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:59.0) Gecko/20100101 Firefox/59.0', 'eyJfdG9rZW4iOiJvWHc4UHQ1R2F3Vmt3cHZVNVFTZklrN0VaYmVOb0FsZHg1VjBBN2dUIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795473255),
('EeG0OF9HJ5el9c5PiTPsJ66APMRLeUMZaigSEZEd', NULL, '34.96.44.173', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJ5dUNGb0ZvNTZuZFgyeDNsSjV2NGpyVENFUWxFMVpxblc4N3ppSU13IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795459849),
('ehq0HtYCY6yEoN1W3jS0n9iEFedUSshKG81j2EBG', NULL, '34.96.46.32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJYanJ2MXBiSVlXZVRwMUlWWnZ3cjVtSWYyejJDTGdaem9ibG9ZTDgyIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473255),
('EQehrlZ3rxR0Z463Hp4ssZPsbamOv0VfpF1iTK7k', NULL, '34.34.233.173', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/66.0.3359.139 Safari/537.36', 'eyJfdG9rZW4iOiJuUlhPM3A4M1NGcE9kU3FNTktXZklwOWtwZ1JhODZZNVgwS3FNek5xIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795459836),
('FAOUyFGMwAHm34iwN6biAXDTDAbzesVEbcZEyS6a', NULL, '34.96.46.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJmaHVYcTNUTjEwS3pVUzUwTG1vb05yZ1lJd1k3MlV4dkVSZE9EQmpBIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795473284),
('FHuLuFuZsutlF1rWr9FMwaNl1pkMHRGQsKDg1vlL', NULL, '136.124.33.138', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/11.1 Safari/605.1.15', 'eyJfdG9rZW4iOiJtTWJCS2N4WnNhZzBVdkp0cGhidXNTV0ljUFhLNlBLR2VNMk5SRUtCIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795474457),
('fr1lw9xhIdYyRuASxcL7SDGLbZkY6I8lvW1m8J2F', NULL, '136.67.76.233', 'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36', 'eyJfdG9rZW4iOiJrVjNlT3pBZ1hvQ3F2ZzRpdVlzbmduV3lBUmxhbFhFUGRVZjRBSFZoIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795499442),
('FsTpAzrd1AMkhG7bTRTtmQtW5XrI155xaMiehV0P', NULL, '3.223.154.19', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/86.0.4240.193 Safari/537.36', 'eyJfdG9rZW4iOiJSZVh6bkVQZmVSemIzcjBLcWdVUmlQY0pYUjkxREhPd3M4Z283RHRKIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795457360),
('G1Ak4OgJDO5wleVumCFVI0wewuXEb61tPGkJISVS', NULL, '64.227.147.243', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJmZXZoeUhhQUZ6M1ZOa0tzZzRaYlpIWlVjVGVGU05Hc0cyb2kwOXNOIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795461414),
('GMHx7BGh7cCxaD5X3tPdocIMFZjcT5PTUc8cEdUD', NULL, '35.198.146.57', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJJbmJidDR5WVY3ZjR4aENYUzdMcWR0TFVLOHVIeklKU09aNUxUSGZQIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795457584),
('Gzivy6C14sdoLohRmw4NWoR62SOFTplQzZFOWjDm', NULL, '35.198.146.57', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJrS1N0TXd4N3M3eVJYbG9lc0MxMGZUVjllVUg4ZmdCd2FBTkRadW5mIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795457546),
('HQz1Rcon3LUPhQAcFAb4xYLWY65b3iNhd91ZDsAR', NULL, '34.34.233.173', 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:59.0) Gecko/20100101 Firefox/59.0', 'eyJfdG9rZW4iOiJMWFZrenB1RnhGdGhMQ3lGbEpBVEUxVlhvWGVaS3QwOFU5VExnem5xIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795459835),
('HTp0chGxzmTu8IvX5n13EAUndgAtO1IP6CObbcLP', NULL, '31.209.100.186', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:70.0) Gecko/20100101 Firefox/70.0', 'eyJfdG9rZW4iOiJKYzJ1WmVuaHg3U2Jvb0J0VklPSHZqREVZTWtCdzF0aVVJS1I3Tm1HIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795475345),
('IxkhoQhvSuKzvZiwLCNAC2qWm4WdafpxkvqTedDv', NULL, '3.230.90.224', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/109.0.5414.119 Safari/537.36', 'eyJfdG9rZW4iOiJONmJYZU41Y0ZrTUc5dkRic3BZbUJqRm9CdmhKcnoxcDVSdVp1OGJSIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795457127),
('jF4eNU7QaTG4zPYaKm7AwCqly2oMoTzvPLd7uJSo', NULL, '100.57.75.226', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJEQ01ROTFuZU1kWDRZcVp6SHc1dkprQW1pR09CY0RSUGdycG1MME9BIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795457127),
('jHx6yfJaiRKVGWk2dXBPnCrf97R5jxRqybLp9AGM', NULL, '188.166.224.6', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.149 Safari/537.36', 'eyJfdG9rZW4iOiJIYU1EbTlMZHBBa0w1VVlQQ3RUcW9TTzhlZExhSUVvelNZT2trY3hFIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795504647),
('JuIRPhRR6zBdgn1IvaqGsk4Hekdu40iN2cNErrUo', NULL, '20.214.228.16', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJGbVNYanV4aDc5QlVBV2ZQSjROczdsck9HdTZ2NnNuMThsMVVSbzZsIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795474568),
('Ke97uk4QK6r42W8TnqyBrxcqnZ5Yz8LKy7Dy4xtJ', NULL, '136.124.33.138', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJZT2laN2xZQ2RwVXpoUWZIdXZWVFZyb1NxQkhjU2NTR2hDbnROTG8wIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795474457),
('KvVWs6nK0HvD0rTSL5p0HNqo8fM4p3fzOsxIDXWI', NULL, '136.67.76.233', 'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36', 'eyJfdG9rZW4iOiJJSHVjUWNCRXRYWVVLZWVXQlVQZGFVNHdaNVNXTWtmUnhvZWU5bUZDIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795499442),
('MSxSBiQzRJsb0OYn4gn7nZNQPoB0QXLtEZa15BFO', NULL, '81.168.41.10', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJxZHROVEFBbUwzZjlGMnNkSnNJcVBWSkVXeDBrdGh6ZHhlV3p6VFB3IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795549384),
('nONdW3bqccC0GXWg0StGZPfsjHJKMelqKO2ig3Wk', NULL, '35.184.221.242', 'Mozilla/5.0 (compatible; CMS-Checker/1.0; +https://example.com)', 'eyJfdG9rZW4iOiJ0cmJEc2VNVFlmMXR0a1pQcG16OUFKZmpTcmVPakh0T2RrWW9BZEVYIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795543595),
('nZZ4vsXq6B3k0T2CrtqbCIGYI22I9kdAy9mDfWpW', NULL, '64.227.147.243', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJnQVdOR0lJVk1EV295V3BoWjZ6Y2RhUUIwTUM2aWhyVjhhaXRaOGtYIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795461416),
('OBacjpLmsDuK74sfodxpgfqUFQhHGaj9iEdNCW9I', NULL, '34.96.46.32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJoN3RiN2JvT3RZUHNvWEFoQTBNa01Tdkd3TkpMWE1aQ0dCbWM2bUc1IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795473255),
('otBpVWf0ZVTQvbGpPlmmSEyWgp44FA7tttDHbGQK', NULL, '34.96.46.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJUVzRtVExnVDg4bzVWMjgySkFucG9zUmowS0NCdEhYTXJEQndtTkV5IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795473283),
('qbru5O3vl99VU8lYjw2wx3Mbh6TrUR0xLlO2X83L', NULL, '87.236.176.105', 'Mozilla/5.0 (compatible; InternetMeasurement/1.0; +https://internet-measurement.com/)', 'eyJfdG9rZW4iOiJiM1ZZZXA5c3BWUld4VmNFbU0xRXFxbDg4aFFHcTE3cDgzV1dub0x4IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795461376),
('RIci17UBqxjhDeVplTGq9knCzrvUlv047vtwMXBz', NULL, '176.74.198.3', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 Agency/93.8.2357.5', 'eyJfdG9rZW4iOiJJWUY2Uzh0VFVnTWNlQ1NnNG8wdFZYZHJVOXBCUFhvNEI5ZzFqOTVrIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795489279),
('Sgjr6XC8lJfmOVHDsNCPFGcmIEmRpkyavxL7TcNt', NULL, '34.96.44.173', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJuN2VyUUtQd0p0THBGVkxoRjJVeUJraDUzd0VKUndxcEhIaW9MSFNuIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795459849),
('SvyrfKU4rYrbPzOMcUyBh5tHn6VDVExsA4QJM6rB', NULL, '34.96.44.173', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/66.0.3359.139 Safari/537.36', 'eyJfdG9rZW4iOiJScGQ4QnlUZEdjYXgwN0ZHSUxyeUtYb0hqWFFxeHRQbDc5S0wzWnBvIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795459849),
('swoQtlow0HIqP2vik66LKtTzpApQsr74qbJSck0I', NULL, '104.253.228.192', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiI4ZXZTWFRhaVp2V0l3RE9HWG8yc2tJZENrNVZGM0FMM1pOZ0tNV0ppIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795463093),
('T3AX22gV1fFJDpxXE7FZCZqrwSead5tH7Yz1ph9k', NULL, '178.120.85.178', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36', 'eyJfdG9rZW4iOiJHekp4Vk1pTGxIZ0tadk1kS1dGT0twUHR1WXFEd2NRZU9oZ2NQOWZVIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795529493),
('t40R8rUmBtuh473qyFQy9BOMePRUsdUv13KTVpqY', NULL, '98.94.208.88', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIxNk9GSDJ5SVFtOFc1bFRoZmRPUDRYN3E4MHI1SjV6MnpVeEtNV2ZpIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795456813),
('UEp1RQfpD98efI1fplAw6BUwcaqiGAR1PLyWhMuQ', NULL, '171.96.86.103', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'eyJfdG9rZW4iOiJiUGxzTnZrY3JWdlMzVWhaRldYdUxpYVdUTVZOY0VKb1UzeHZRd05ZIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795468783),
('vd4TlJouPicG6cumR9Yvj4mZyrY1mt5VYNBBOfSf', NULL, '45.92.86.177', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:70.0) Gecko/20100101 Firefox/70.0', 'eyJfdG9rZW4iOiJHQmpIaVBJcVBuNU5VVlk2blRKaUtEU2I5R0ZndTVQcXNJaUtNVndKIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795477204),
('vfFFw0rPLYO48lL6LmySLf4SmCgtmq83DiJSf5gC', NULL, '98.94.208.88', 'Mozilla/5.0 (X11; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/112.0', 'eyJfdG9rZW4iOiI4WHhDM0xxN1o5REVIdDh0b1lwRDRzaFdrSVZ0Z0YwVzB6SkpyMUx5IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3d3dy53ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795456967),
('yf6R5AlQqO4xVzt1lZhjIbKH9wqcg2Fd8eFWVnlX', NULL, '34.139.140.33', 'Mozilla/5.0 (compatible; CMS-Checker/1.0; +https://example.com)', 'eyJfdG9rZW4iOiJuSXFwSlpoVU5lV3pES1FIeUtDSTVCOGVyWTh2a2Rsc0Y0cW1WbjJtIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795532337),
('ymtKNzNNmb9w4lY8K3KTwXrNuCekzL978F0ZvQFZ', NULL, '20.214.228.16', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJld0FQM0t5ME9qdVF3VW9XbUtIdmJTZHVnT1dEWGpKRXk4cjdlWUF6IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795550116),
('YuDsLwRw9keP8zbzeLFYoTHSbTSS1BOcVxRPFjyg', NULL, '136.124.34.168', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299', 'eyJfdG9rZW4iOiJFYkQ4WmJqajZKbEVDWTh6ZWoxVmZ5RnEyaGlnT2xFdXppQXRYZDh2IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795473266),
('ZHrTNz3LJ5iCsOrhBcF2rAtRQq7ymjAvBxwrzmWi', NULL, '8.230.119.86', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJ2TTlWTE9mUkRsaW9wS0llYk1BSkJGQkJBZGoxazgwajZuaVl3eDZiIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93d3cud2Vic2l0ZS05MTYwYTM3Yy5kZmMuaWpoLm15Ymx1ZWhvc3QubWUiLCJyb3V0ZSI6ImhvbWUifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119fQ==', 1795455040),
('ZKetPc0IT1j6UvCQBGQqVdegzLWavXxplIfrgrhW', NULL, '149.57.180.190', 'Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIyQnhFRGs4dDdKU0liTUcxSzJ1eUlVbWlyWlR2TWJBNlliQlBKbWVQIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHBzOlwvXC93ZWJzaXRlLTkxNjBhMzdjLmRmYy5pamgubXlibHVlaG9zdC5tZSIsInJvdXRlIjoiaG9tZSJ9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19', 1795463733),
('ZNZNKBmXH5d4meAVCMBpwRXTp37mKgVJ0BvtY0h9', NULL, '136.124.34.168', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_13_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/66.0.3359.139 Safari/537.36', 'eyJfdG9rZW4iOiJyRXpDSmRGbGppejBNSGJzMjdVRkdHQnRPWTlneDI4NWtCTkJKRElPIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3dlYnNpdGUtOTE2MGEzN2MuZGZjLmlqaC5teWJsdWVob3N0Lm1lIiwicm91dGUiOiJob21lIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795473266);

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `student_id` int UNSIGNED NOT NULL,
  `tenant_id` int DEFAULT NULL,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `preferred_name` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `grade` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `address_line_1` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line_2` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state_province` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_contact_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_contact_relationship` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_contact_phone` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`student_id`, `tenant_id`, `first_name`, `last_name`, `preferred_name`, `phone`, `grade`, `created_at`, `user_id`, `address_line_1`, `address_line_2`, `city`, `state_province`, `postal_code`, `country`, `emergency_contact_name`, `emergency_contact_relationship`, `emergency_contact_phone`) VALUES
(5, 1, 'Bright', 'Sparks', NULL, NULL, 'Ungraded', '2026-11-26 00:00:00', 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `student_advising_requests`
--

CREATE TABLE `student_advising_requests` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `advisor_teacher_id` int UNSIGNED DEFAULT NULL,
  `topic` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `preferred_at` timestamp NULL DEFAULT NULL,
  `scheduled_at` timestamp NULL DEFAULT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'requested',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_attendance`
--

CREATE TABLE `student_attendance` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `course_section_id` bigint UNSIGNED NOT NULL,
  `recorded_on` date NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `minutes_late` smallint UNSIGNED DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_document_requests`
--

CREATE TABLE `student_document_requests` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `document_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `purpose` varchar(160) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'requested',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `requested_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `fulfilled_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_financial_awards`
--

CREATE TABLE `student_financial_awards` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `award_type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `amount_cents` bigint UNSIGNED NOT NULL DEFAULT '0',
  `requirements` text COLLATE utf8mb4_unicode_ci,
  `awarded_at` date DEFAULT NULL,
  `disbursed_at` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_holds`
--

CREATE TABLE `student_holds` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `severity` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'warning',
  `resolution_steps` text COLLATE utf8mb4_unicode_ci,
  `due_at` date DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_invoices`
--

CREATE TABLE `student_invoices` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `invoice_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount_cents` bigint UNSIGNED NOT NULL,
  `due_at` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_messages`
--

CREATE TABLE `student_messages` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `created_by` bigint UNSIGNED NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `published_at` timestamp NULL DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_payments`
--

CREATE TABLE `student_payments` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `invoice_id` bigint UNSIGNED NOT NULL,
  `amount_cents` bigint UNSIGNED NOT NULL,
  `received_at` datetime NOT NULL,
  `reference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_payment_plans`
--

CREATE TABLE `student_payment_plans` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `total_cents` bigint UNSIGNED NOT NULL,
  `installment_cents` bigint UNSIGNED NOT NULL,
  `installments_count` tinyint UNSIGNED NOT NULL,
  `paid_installments` tinyint UNSIGNED NOT NULL DEFAULT '0',
  `starts_at` date DEFAULT NULL,
  `next_due_at` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_support_requests`
--

CREATE TABLE `student_support_requests` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `student_id` int UNSIGNED NOT NULL,
  `category` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(24) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `response` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `teachers`
--

CREATE TABLE `teachers` (
  `teacher_id` int UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `user_id` bigint UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teachers`
--

INSERT INTO `teachers` (`teacher_id`, `tenant_id`, `first_name`, `last_name`, `subject`, `created_at`, `user_id`) VALUES
(5, 1, 'Xavier', 'Ellis', 'General', '2026-11-23 00:49:17', 4);

-- --------------------------------------------------------

--
-- Table structure for table `teams`
--

CREATE TABLE `teams` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_personal` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teams`
--

INSERT INTO `teams` (`id`, `name`, `slug`, `is_personal`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Kane\'s Team', 'kanes-team', 1, '2026-11-18 22:01:52', '2026-11-18 22:01:52', NULL),
(2, 'Deego Blaze\'s Team', 'deego-blazes-team', 1, '2026-11-18 22:17:17', '2026-11-18 22:17:17', NULL),
(3, 'Bright Sparks\'s Team', 'bright-sparkss-team', 1, '2026-11-19 05:15:47', '2026-11-19 05:15:47', NULL),
(4, 'Xavier Ellis\'s Team', 'xavier-elliss-team', 1, '2026-11-21 23:25:28', '2026-11-21 23:25:28', NULL),
(5, 'Ran Tam', 'ran-tam', 0, '2026-11-23 00:29:05', '2026-11-23 00:30:16', '2026-11-23 00:30:16');

-- --------------------------------------------------------

--
-- Table structure for table `team_invitations`
--

CREATE TABLE `team_invitations` (
  `id` bigint UNSIGNED NOT NULL,
  `code` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `team_id` bigint UNSIGNED NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `invited_by` bigint UNSIGNED NOT NULL,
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
  `id` bigint UNSIGNED NOT NULL,
  `team_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `team_members`
--

INSERT INTO `team_members` (`id`, `team_id`, `user_id`, `role`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'owner', '2026-11-18 22:01:52', '2026-11-18 22:01:52'),
(3, 3, 3, 'owner', '2026-11-19 05:15:47', '2026-11-19 05:15:47'),
(4, 4, 4, 'owner', '2026-11-21 23:25:28', '2026-11-21 23:25:28');

-- --------------------------------------------------------

--
-- Table structure for table `tenants`
--

CREATE TABLE `tenants` (
  `tenant_id` int UNSIGNED NOT NULL,
  `school_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line_2` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state_province` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `graduation_credits_required` smallint UNSIGNED NOT NULL DEFAULT '120'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenants`
--

INSERT INTO `tenants` (`tenant_id`, `school_name`, `address`, `address_line_2`, `city`, `state_province`, `postal_code`, `country`, `created_at`, `graduation_credits_required`) VALUES
(1, 'Mary', NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 22:01:51', 120),
(2, 'University of Economics', NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-18 22:17:17', 120);

-- --------------------------------------------------------

--
-- Table structure for table `tenant_grading_scales`
--

CREATE TABLE `tenant_grading_scales` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `letter_grade` varchar(12) COLLATE utf8mb4_unicode_ci NOT NULL,
  `minimum_percent` decimal(5,2) NOT NULL,
  `gpa_points` decimal(3,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenant_grading_scales`
--

INSERT INTO `tenant_grading_scales` (`id`, `tenant_id`, `letter_grade`, `minimum_percent`, `gpa_points`, `created_at`, `updated_at`) VALUES
(13, 2, 'A', 93.00, 4.00, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(14, 2, 'A-', 90.00, 3.70, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(15, 2, 'B+', 87.00, 3.30, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(16, 2, 'B', 83.00, 3.00, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(17, 2, 'B-', 80.00, 2.70, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(18, 2, 'C+', 77.00, 2.30, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(19, 2, 'C', 73.00, 2.00, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(20, 2, 'C-', 70.00, 1.70, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(21, 2, 'D+', 67.00, 1.30, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(22, 2, 'D', 63.00, 1.00, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(23, 2, 'D-', 60.00, 0.70, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(24, 2, 'F', 0.00, 0.00, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(61, 1, 'A', 95.00, 4.00, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(62, 1, 'A-', 85.00, 3.70, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(63, 1, 'B+', 75.00, 3.30, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(64, 1, 'B', 70.00, 3.00, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(65, 1, 'B-', 65.00, 2.70, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(66, 1, 'C+', 60.00, 2.30, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(67, 1, 'C', 55.00, 2.00, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(68, 1, 'C-', 50.00, 1.70, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(69, 1, 'D+', 45.00, 1.30, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(70, 1, 'D', 40.00, 1.00, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(71, 1, 'D-', 35.00, 0.70, '2026-11-22 23:47:32', '2026-11-22 23:47:32'),
(72, 1, 'F', 0.00, 0.00, '2026-11-22 23:47:32', '2026-11-22 23:47:32');

-- --------------------------------------------------------

--
-- Table structure for table `tenant_roles`
--

CREATE TABLE `tenant_roles` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT '0',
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
(6, 2, 'Teacher', 1, '2026-11-19 02:52:28', '2026-11-19 02:52:28'),
(7, 1, 'Finance', 1, '2026-11-21 21:22:17', '2026-11-21 21:22:17'),
(8, 2, 'Finance', 1, '2026-11-21 21:22:17', '2026-11-21 21:22:17');

-- --------------------------------------------------------

--
-- Table structure for table `tenant_role_permissions`
--

CREATE TABLE `tenant_role_permissions` (
  `tenant_role_id` bigint UNSIGNED NOT NULL,
  `permission` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tenant_role_permissions`
--

INSERT INTO `tenant_role_permissions` (`tenant_role_id`, `permission`) VALUES
(1, 'advising.manage'),
(1, 'advising.request'),
(1, 'advising.view'),
(1, 'assignments.manage'),
(1, 'assignments.submit'),
(1, 'assignments.view'),
(1, 'attendance.manage'),
(1, 'attendance.view'),
(1, 'catalog.view'),
(1, 'communications.manage'),
(1, 'communications.view'),
(1, 'course-content.manage'),
(1, 'courses.create'),
(1, 'courses.delete'),
(1, 'courses.update'),
(1, 'courses.view'),
(1, 'documents.manage'),
(1, 'documents.request'),
(1, 'documents.view'),
(1, 'enrollments.create'),
(1, 'enrollments.delete'),
(1, 'enrollments.update'),
(1, 'enrollments.view'),
(1, 'finance.manage'),
(1, 'finance.view'),
(1, 'financial-aid.manage'),
(1, 'financial-aid.view'),
(1, 'grades.manage'),
(1, 'grades.view'),
(1, 'holds.manage'),
(1, 'holds.view'),
(1, 'lesson-progress.update'),
(1, 'messages.manage'),
(1, 'messages.view'),
(1, 'payment-plans.manage'),
(1, 'payment-plans.view'),
(1, 'reports.create'),
(1, 'reports.view'),
(1, 'resources.manage'),
(1, 'resources.view'),
(1, 'roles.manage'),
(1, 'schedule.view'),
(1, 'sections.manage'),
(1, 'student-profile.update'),
(1, 'student-profile.view'),
(1, 'students.create'),
(1, 'students.delete'),
(1, 'students.update'),
(1, 'students.view'),
(1, 'support.manage'),
(1, 'support.request'),
(1, 'support.view'),
(1, 'teachers.create'),
(1, 'teachers.delete'),
(1, 'teachers.update'),
(1, 'teachers.view'),
(1, 'terms.manage'),
(1, 'tuition.pay'),
(1, 'tuition.view'),
(1, 'users.manage'),
(2, 'advising.request'),
(2, 'advising.view'),
(2, 'assignments.submit'),
(2, 'assignments.view'),
(2, 'attendance.view'),
(2, 'catalog.view'),
(2, 'communications.view'),
(2, 'documents.request'),
(2, 'documents.view'),
(2, 'enrollments.create'),
(2, 'enrollments.delete'),
(2, 'enrollments.view'),
(2, 'financial-aid.view'),
(2, 'grades.view'),
(2, 'holds.view'),
(2, 'lesson-progress.update'),
(2, 'messages.view'),
(2, 'payment-plans.view'),
(2, 'resources.view'),
(2, 'schedule.view'),
(2, 'student-profile.update'),
(2, 'student-profile.view'),
(2, 'support.request'),
(2, 'support.view'),
(2, 'tuition.pay'),
(2, 'tuition.view'),
(3, 'advising.manage'),
(3, 'advising.request'),
(3, 'advising.view'),
(3, 'assignments.manage'),
(3, 'assignments.submit'),
(3, 'assignments.view'),
(3, 'attendance.manage'),
(3, 'attendance.view'),
(3, 'catalog.view'),
(3, 'communications.manage'),
(3, 'communications.view'),
(3, 'course-content.manage'),
(3, 'courses.create'),
(3, 'courses.delete'),
(3, 'courses.update'),
(3, 'courses.view'),
(3, 'documents.manage'),
(3, 'documents.request'),
(3, 'documents.view'),
(3, 'enrollments.create'),
(3, 'enrollments.delete'),
(3, 'enrollments.update'),
(3, 'enrollments.view'),
(3, 'finance.manage'),
(3, 'finance.view'),
(3, 'financial-aid.manage'),
(3, 'financial-aid.view'),
(3, 'grades.manage'),
(3, 'grades.view'),
(3, 'holds.manage'),
(3, 'holds.view'),
(3, 'lesson-progress.update'),
(3, 'messages.manage'),
(3, 'messages.view'),
(3, 'payment-plans.manage'),
(3, 'payment-plans.view'),
(3, 'reports.create'),
(3, 'reports.view'),
(3, 'resources.manage'),
(3, 'resources.view'),
(3, 'roles.manage'),
(3, 'schedule.view'),
(3, 'sections.manage'),
(3, 'student-profile.update'),
(3, 'student-profile.view'),
(3, 'students.create'),
(3, 'students.delete'),
(3, 'students.update'),
(3, 'students.view'),
(3, 'support.manage'),
(3, 'support.request'),
(3, 'support.view'),
(3, 'teachers.create'),
(3, 'teachers.delete'),
(3, 'teachers.update'),
(3, 'teachers.view'),
(3, 'terms.manage'),
(3, 'tuition.pay'),
(3, 'tuition.view'),
(3, 'users.manage'),
(4, 'advising.request'),
(4, 'advising.view'),
(4, 'assignments.submit'),
(4, 'assignments.view'),
(4, 'attendance.view'),
(4, 'catalog.view'),
(4, 'communications.view'),
(4, 'documents.request'),
(4, 'documents.view'),
(4, 'enrollments.create'),
(4, 'enrollments.delete'),
(4, 'enrollments.view'),
(4, 'financial-aid.view'),
(4, 'grades.view'),
(4, 'holds.view'),
(4, 'lesson-progress.update'),
(4, 'messages.view'),
(4, 'payment-plans.view'),
(4, 'resources.view'),
(4, 'schedule.view'),
(4, 'student-profile.update'),
(4, 'student-profile.view'),
(4, 'support.request'),
(4, 'support.view'),
(4, 'tuition.pay'),
(4, 'tuition.view'),
(5, 'advising.manage'),
(5, 'advising.view'),
(5, 'assignments.manage'),
(5, 'assignments.view'),
(5, 'attendance.manage'),
(5, 'attendance.view'),
(5, 'communications.manage'),
(5, 'communications.view'),
(5, 'course-content.manage'),
(5, 'courses.view'),
(5, 'grades.manage'),
(5, 'grades.view'),
(5, 'messages.manage'),
(5, 'messages.view'),
(5, 'resources.manage'),
(5, 'resources.view'),
(5, 'schedule.view'),
(5, 'students.view'),
(5, 'support.manage'),
(5, 'support.view'),
(6, 'advising.manage'),
(6, 'advising.view'),
(6, 'assignments.manage'),
(6, 'assignments.view'),
(6, 'attendance.manage'),
(6, 'attendance.view'),
(6, 'communications.manage'),
(6, 'communications.view'),
(6, 'course-content.manage'),
(6, 'courses.view'),
(6, 'grades.manage'),
(6, 'grades.view'),
(6, 'messages.manage'),
(6, 'messages.view'),
(6, 'resources.manage'),
(6, 'resources.view'),
(6, 'schedule.view'),
(6, 'students.view'),
(6, 'support.manage'),
(6, 'support.view'),
(7, 'finance.manage'),
(7, 'finance.view'),
(7, 'financial-aid.manage'),
(7, 'financial-aid.view'),
(7, 'payment-plans.manage'),
(7, 'payment-plans.view'),
(8, 'finance.manage'),
(8, 'finance.view'),
(8, 'financial-aid.manage'),
(8, 'financial-aid.view'),
(8, 'payment-plans.manage'),
(8, 'payment-plans.view');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint UNSIGNED NOT NULL,
  `tenant_id` int NOT NULL,
  `tenant_role_id` bigint UNSIGNED DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `deactivated_at` timestamp NULL DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `current_team_id` bigint UNSIGNED DEFAULT NULL,
  `two_factor_secret` text COLLATE utf8mb4_unicode_ci,
  `two_factor_recovery_codes` text COLLATE utf8mb4_unicode_ci,
  `two_factor_confirmed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `tenant_id`, `tenant_role_id`, `name`, `email`, `is_active`, `deactivated_at`, `email_verified_at`, `password`, `current_team_id`, `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Kane', 'mkane@gmail.com', 1, NULL, NULL, '$2y$12$3oNzwGaOMdHW0TvLi8f7n.0vhVF.gyQ9bED8Tp0w7HtyI/YEGyGIq', 1, NULL, NULL, NULL, NULL, '2026-11-18 22:01:52', '2026-11-23 00:30:16'),
(3, 1, 2, 'Bright Sparks', 'bsparks@gmail.com', 1, NULL, NULL, '$2y$12$lK876xS.rkki8yLesjcbJ.AByZRxCRdpOMbkp/wabaaAihJdnULJu', 3, NULL, NULL, NULL, NULL, '2026-11-19 05:15:47', '2026-11-22 22:25:45'),
(4, 1, 5, 'Xavier Ellis', 'xellis@gmail.com', 1, NULL, NULL, '$2y$12$GshyXKcRE/ohEPmKI57nT.SY4376TVS3bEU3JjVfXckCsse3HhsXm', 4, NULL, NULL, NULL, NULL, '2026-11-21 23:25:28', '2026-11-22 22:25:48');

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
-- Indexes for table `assignments`
--
ALTER TABLE `assignments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `assignments_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `assignments_tenant_id_course_section_id_due_at_index` (`tenant_id`,`course_section_id`,`due_at`),
  ADD KEY `assignments_course_section_id_tenant_id_foreign` (`course_section_id`,`tenant_id`),
  ADD KEY `assignments_created_by_tenant_id_foreign` (`created_by`,`tenant_id`),
  ADD KEY `assignments_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `assignment_submissions`
--
ALTER TABLE `assignment_submissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `assignment_submissions_assignment_id_student_id_unique` (`assignment_id`,`student_id`),
  ADD KEY `assignment_submissions_assignment_id_tenant_id_foreign` (`assignment_id`,`tenant_id`),
  ADD KEY `assignment_submissions_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `assignment_submissions_tenant_id_index` (`tenant_id`);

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
-- Indexes for table `campus_posts`
--
ALTER TABLE `campus_posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `campus_posts_tenant_id_published_at_index` (`tenant_id`,`published_at`),
  ADD KEY `campus_posts_created_by_tenant_id_foreign` (`created_by`,`tenant_id`),
  ADD KEY `campus_posts_tenant_id_index` (`tenant_id`);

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
-- Indexes for table `course_resources`
--
ALTER TABLE `course_resources`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_resources_course_section_id_tenant_id_foreign` (`course_section_id`,`tenant_id`),
  ADD KEY `course_resources_uploaded_by_tenant_id_foreign` (`uploaded_by`,`tenant_id`),
  ADD KEY `course_resources_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `course_sections`
--
ALTER TABLE `course_sections`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `course_sections_id_tenant_id_unique` (`id`,`tenant_id`),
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
-- Indexes for table `grade_comment_banks`
--
ALTER TABLE `grade_comment_banks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `grade_comment_banks_tenant_id_created_by_title_unique` (`tenant_id`,`created_by`,`title`),
  ADD KEY `grade_comment_banks_created_by_tenant_id_foreign` (`created_by`,`tenant_id`),
  ADD KEY `grade_comment_banks_tenant_id_index` (`tenant_id`);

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
  ADD KEY `reports_user_id_foreign` (`user_id`),
  ADD KEY `reports_tenant_id_index` (`tenant_id`);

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
  ADD UNIQUE KEY `students_student_id_tenant_id_unique` (`student_id`,`tenant_id`),
  ADD KEY `students_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_advising_requests`
--
ALTER TABLE `student_advising_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_advising_requests_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `advising_tenant_student_status_idx` (`tenant_id`,`student_id`,`status`),
  ADD KEY `student_advising_requests_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_advising_requests_advisor_teacher_id_foreign` (`advisor_teacher_id`),
  ADD KEY `student_advising_requests_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_attendance`
--
ALTER TABLE `student_attendance`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_attendance_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD UNIQUE KEY `attendance_student_section_date_unique` (`student_id`,`course_section_id`,`recorded_on`),
  ADD KEY `attendance_tenant_student_date_idx` (`tenant_id`,`student_id`,`recorded_on`),
  ADD KEY `student_attendance_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_attendance_course_section_id_tenant_id_foreign` (`course_section_id`,`tenant_id`),
  ADD KEY `student_attendance_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_document_requests`
--
ALTER TABLE `student_document_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_document_requests_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `doc_reqs_tenant_student_date_idx` (`tenant_id`,`student_id`,`requested_at`),
  ADD KEY `student_document_requests_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_document_requests_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_financial_awards`
--
ALTER TABLE `student_financial_awards`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_financial_awards_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `awards_tenant_student_status_idx` (`tenant_id`,`student_id`,`status`),
  ADD KEY `student_financial_awards_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_financial_awards_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_holds`
--
ALTER TABLE `student_holds`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_holds_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `holds_tenant_student_open_idx` (`tenant_id`,`student_id`,`resolved_at`),
  ADD KEY `student_holds_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_holds_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_invoices`
--
ALTER TABLE `student_invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_invoices_tenant_id_invoice_number_unique` (`tenant_id`,`invoice_number`),
  ADD UNIQUE KEY `student_invoices_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `student_invoices_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_invoices_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_messages`
--
ALTER TABLE `student_messages`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_messages_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `messages_tenant_student_published_idx` (`tenant_id`,`student_id`,`published_at`),
  ADD KEY `student_messages_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_messages_created_by_tenant_id_foreign` (`created_by`,`tenant_id`),
  ADD KEY `student_messages_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_payments`
--
ALTER TABLE `student_payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_payments_tenant_id_received_at_index` (`tenant_id`,`received_at`),
  ADD KEY `student_payments_invoice_id_tenant_id_foreign` (`invoice_id`,`tenant_id`),
  ADD KEY `student_payments_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_payment_plans`
--
ALTER TABLE `student_payment_plans`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_payment_plans_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `plans_tenant_student_status_idx` (`tenant_id`,`student_id`,`status`),
  ADD KEY `student_payment_plans_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_payment_plans_tenant_id_index` (`tenant_id`);

--
-- Indexes for table `student_support_requests`
--
ALTER TABLE `student_support_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_support_requests_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `support_tenant_student_status_idx` (`tenant_id`,`student_id`,`status`),
  ADD KEY `student_support_requests_student_id_tenant_id_foreign` (`student_id`,`tenant_id`),
  ADD KEY `student_support_requests_tenant_id_index` (`tenant_id`);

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
-- Indexes for table `tenant_grading_scales`
--
ALTER TABLE `tenant_grading_scales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tenant_grading_scales_tenant_id_letter_grade_unique` (`tenant_id`,`letter_grade`),
  ADD UNIQUE KEY `tenant_grading_scales_tenant_id_minimum_percent_unique` (`tenant_id`,`minimum_percent`),
  ADD KEY `tenant_grading_scales_tenant_id_index` (`tenant_id`);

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
  ADD UNIQUE KEY `users_id_tenant_id_unique` (`id`,`tenant_id`),
  ADD KEY `users_current_team_id_foreign` (`current_team_id`),
  ADD KEY `users_tenant_role_id_index` (`tenant_role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `academic_terms`
--
ALTER TABLE `academic_terms`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `assignments`
--
ALTER TABLE `assignments`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `assignment_submissions`
--
ALTER TABLE `assignment_submissions`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `campus_posts`
--
ALTER TABLE `campus_posts`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `course_id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `course_modules`
--
ALTER TABLE `course_modules`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `course_resources`
--
ALTER TABLE `course_resources`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `course_sections`
--
ALTER TABLE `course_sections`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `enrollment_id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `grade_comment_banks`
--
ALTER TABLE `grade_comment_banks`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `student_id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `student_advising_requests`
--
ALTER TABLE `student_advising_requests`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_attendance`
--
ALTER TABLE `student_attendance`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_document_requests`
--
ALTER TABLE `student_document_requests`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_financial_awards`
--
ALTER TABLE `student_financial_awards`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_holds`
--
ALTER TABLE `student_holds`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_invoices`
--
ALTER TABLE `student_invoices`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_messages`
--
ALTER TABLE `student_messages`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_payments`
--
ALTER TABLE `student_payments`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_payment_plans`
--
ALTER TABLE `student_payment_plans`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `student_support_requests`
--
ALTER TABLE `student_support_requests`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `teachers`
--
ALTER TABLE `teachers`
  MODIFY `teacher_id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `teams`
--
ALTER TABLE `teams`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `team_invitations`
--
ALTER TABLE `team_invitations`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `team_members`
--
ALTER TABLE `team_members`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `tenants`
--
ALTER TABLE `tenants`
  MODIFY `tenant_id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `tenant_grading_scales`
--
ALTER TABLE `tenant_grading_scales`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=73;

--
-- AUTO_INCREMENT for table `tenant_roles`
--
ALTER TABLE `tenant_roles`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `assignments`
--
ALTER TABLE `assignments`
  ADD CONSTRAINT `assignments_course_section_id_tenant_id_foreign` FOREIGN KEY (`course_section_id`,`tenant_id`) REFERENCES `course_sections` (`id`, `tenant_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `assignments_created_by_tenant_id_foreign` FOREIGN KEY (`created_by`,`tenant_id`) REFERENCES `users` (`id`, `tenant_id`);

--
-- Constraints for table `assignment_submissions`
--
ALTER TABLE `assignment_submissions`
  ADD CONSTRAINT `assignment_submissions_assignment_id_tenant_id_foreign` FOREIGN KEY (`assignment_id`,`tenant_id`) REFERENCES `assignments` (`id`, `tenant_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `assignment_submissions_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `campus_posts`
--
ALTER TABLE `campus_posts`
  ADD CONSTRAINT `campus_posts_created_by_tenant_id_foreign` FOREIGN KEY (`created_by`,`tenant_id`) REFERENCES `users` (`id`, `tenant_id`);

--
-- Constraints for table `course_modules`
--
ALTER TABLE `course_modules`
  ADD CONSTRAINT `course_modules_course_id_foreign` FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`) ON DELETE CASCADE;

--
-- Constraints for table `course_resources`
--
ALTER TABLE `course_resources`
  ADD CONSTRAINT `course_resources_course_section_id_tenant_id_foreign` FOREIGN KEY (`course_section_id`,`tenant_id`) REFERENCES `course_sections` (`id`, `tenant_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `course_resources_uploaded_by_tenant_id_foreign` FOREIGN KEY (`uploaded_by`,`tenant_id`) REFERENCES `users` (`id`, `tenant_id`);

--
-- Constraints for table `grade_comment_banks`
--
ALTER TABLE `grade_comment_banks`
  ADD CONSTRAINT `grade_comment_banks_created_by_tenant_id_foreign` FOREIGN KEY (`created_by`,`tenant_id`) REFERENCES `users` (`id`, `tenant_id`) ON DELETE CASCADE;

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
-- Constraints for table `student_advising_requests`
--
ALTER TABLE `student_advising_requests`
  ADD CONSTRAINT `student_advising_requests_advisor_teacher_id_foreign` FOREIGN KEY (`advisor_teacher_id`) REFERENCES `teachers` (`teacher_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `student_advising_requests_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_attendance`
--
ALTER TABLE `student_attendance`
  ADD CONSTRAINT `student_attendance_course_section_id_tenant_id_foreign` FOREIGN KEY (`course_section_id`,`tenant_id`) REFERENCES `course_sections` (`id`, `tenant_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_attendance_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_document_requests`
--
ALTER TABLE `student_document_requests`
  ADD CONSTRAINT `student_document_requests_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_financial_awards`
--
ALTER TABLE `student_financial_awards`
  ADD CONSTRAINT `student_financial_awards_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_holds`
--
ALTER TABLE `student_holds`
  ADD CONSTRAINT `student_holds_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_invoices`
--
ALTER TABLE `student_invoices`
  ADD CONSTRAINT `student_invoices_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_messages`
--
ALTER TABLE `student_messages`
  ADD CONSTRAINT `student_messages_created_by_tenant_id_foreign` FOREIGN KEY (`created_by`,`tenant_id`) REFERENCES `users` (`id`, `tenant_id`),
  ADD CONSTRAINT `student_messages_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_payments`
--
ALTER TABLE `student_payments`
  ADD CONSTRAINT `student_payments_invoice_id_tenant_id_foreign` FOREIGN KEY (`invoice_id`,`tenant_id`) REFERENCES `student_invoices` (`id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_payment_plans`
--
ALTER TABLE `student_payment_plans`
  ADD CONSTRAINT `student_payment_plans_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

--
-- Constraints for table `student_support_requests`
--
ALTER TABLE `student_support_requests`
  ADD CONSTRAINT `student_support_requests_student_id_tenant_id_foreign` FOREIGN KEY (`student_id`,`tenant_id`) REFERENCES `students` (`student_id`, `tenant_id`) ON DELETE CASCADE;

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
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
