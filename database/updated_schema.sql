-- Updated Database Schema for TNP System with Master Company Table
-- This includes the new requirements for Excel-like management

CREATE DATABASE IF NOT EXISTS tnp_system;
USE tnp_system;

-- First drop all tables that have foreign keys (child tables first)
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS visit_schedules;
DROP TABLE IF EXISTS master_companies;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS company_status_history;
DROP TABLE IF EXISTS company_communication_log;
DROP TABLE IF EXISTS company_placement_history;
DROP TABLE IF EXISTS company_remarks;
DROP TABLE IF EXISTS company_requirements;
DROP TABLE IF EXISTS company_hr_contacts;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Updated users table with TPO and User roles
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('TPO', 'User') NOT NULL DEFAULT 'User',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 2. Master Company Table (Single source of truth)
CREATE TABLE master_companies (
    company_id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    company_type ENUM('Core', 'MNC', 'Startup') DEFAULT NULL,
    city VARCHAR(255),
    area VARCHAR(255),
    branch VARCHAR(500), -- Comma-separated: e.g., "CSE,IT,ECE,MECH,CIVIL"
    package DECIMAL(10,2),
    bond ENUM('Yes', 'No') DEFAULT 'No',
    hr_name VARCHAR(255),
    hr_contact TEXT, -- Multiple numbers separated by commas
    hr_email TEXT, -- Multiple emails separated by commas
    skills TEXT, -- Comma-separated skills
    remarks TEXT,
    visit_year INT,
    visit_date DATE,
    industrial_visit ENUM('Yes', 'No') DEFAULT 'No',
    scope ENUM('Placement', 'Internship', 'Both') DEFAULT NULL,
    company_website VARCHAR(500),
    company_status ENUM('Already Visited', 'Upcoming', 'Pending') DEFAULT 'Pending',
    status_color ENUM('Red', 'Green', 'Yellow', 'None') DEFAULT 'None',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    INDEX idx_status (company_status),
    INDEX idx_visit_year (visit_year),
    INDEX idx_city_area (city, area),
    INDEX idx_company_type (company_type),
    INDEX idx_visit_date (visit_date),
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- 3. Visit Schedules Table
CREATE TABLE visit_schedules (
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    visit_date DATE NOT NULL,
    status_label ENUM('Upcoming', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
    visit_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (company_id) REFERENCES master_companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_visit_date (visit_date),
    INDEX idx_status (status_label)
);

-- 4. Audit Logs Table (Track all edits by TPO)
CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    field_name VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    edited_by INT NOT NULL,
    edited_by_username VARCHAR(255),
    edited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (edited_by) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_edited_by (edited_by),
    INDEX idx_edited_at (edited_at DESC)
);

-- 5. Predefined Branches Reference Table (Optional - for consistency)
CREATE TABLE branches (
    branch_id INT AUTO_INCREMENT PRIMARY KEY,
    branch_code VARCHAR(10) UNIQUE NOT NULL,
    branch_name VARCHAR(100) NOT NULL
);

-- Insert predefined branches
INSERT INTO branches (branch_code, branch_name) VALUES
('CSE', 'Computer Science Engineering'),
('IT', 'Information Technology'),
('ECE', 'Electronics and Communication Engineering'),
('MECH', 'Mechanical Engineering'),
('CIVIL', 'Civil Engineering');

-- 6. Create a sample TPO user for testing
-- Password: 'tpo123' (hashed with bcrypt)
INSERT INTO users (username, email, password_hash, role) VALUES
('tpo_admin', 'tpo@example.com', '$2a$10$YourHashedPasswordHere', 'TPO');

-- Password: 'user123' (hashed with bcrypt)
INSERT INTO users (username, email, password_hash, role) VALUES
('student_user', 'user@example.com', '$2a$10$YourHashedPasswordHere', 'User');

-- Note: You'll need to update the password hashes with actual bcrypt hashes
-- Generate them using: bcrypt.hash('password', 10)
