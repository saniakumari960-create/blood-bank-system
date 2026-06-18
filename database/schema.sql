-- ==============================================
-- BLOOD BANK SYSTEM - COMPLETE SCHEMA
-- ==============================================

-- Create database
CREATE DATABASE IF NOT EXISTS blood_bank_system;
USE blood_bank_system;

-- 1. DONORS TABLE
CREATE TABLE IF NOT EXISTS donors (
    donor_id INT AUTO_INCREMENT PRIMARY KEY,
    donor_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    age INT DEFAULT 0,
    gender ENUM('Male', 'Female', 'Other') DEFAULT 'Male',
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-') NOT NULL,
    weight_kg DECIMAL(5,2),
    phone VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE,
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    last_donation_date DATE,
    total_donations INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_blood_group (blood_group),
    INDEX idx_city (city),
    INDEX idx_phone (phone)
);

-- 2. BLOOD INVENTORY TABLE
CREATE TABLE IF NOT EXISTS blood_inventory (
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-') PRIMARY KEY,
    units_available INT DEFAULT 0 CHECK (units_available >= 0),
    min_threshold INT DEFAULT 5,
    max_capacity INT DEFAULT 50,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    expiry_date DATE
);

-- 3. BLOOD REQUESTS TABLE
CREATE TABLE IF NOT EXISTS blood_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    request_number VARCHAR(20) UNIQUE NOT NULL,
    patient_name VARCHAR(100) NOT NULL,
    patient_age INT,
    patient_blood_group ENUM('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-') NOT NULL,
    units_requested INT NOT NULL CHECK (units_requested > 0),
    units_fulfilled INT DEFAULT 0,
    hospital_name VARCHAR(100) NOT NULL,
    hospital_address TEXT,
    doctor_name VARCHAR(100),
    contact_person VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    urgency_level ENUM('Normal', 'Urgent', 'Critical') DEFAULT 'Normal',
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    required_by_date DATE,
    status ENUM('Pending', 'Approved', 'Fulfilled', 'Rejected', 'Expired') DEFAULT 'Pending',
    approved_by VARCHAR(100),
    approved_date TIMESTAMP NULL,
    notes TEXT,
    INDEX idx_status (status),
    INDEX idx_urgency (urgency_level),
    INDEX idx_request_date (request_date)
);

-- 4. DONATION RECORDS TABLE
CREATE TABLE IF NOT EXISTS donation_records (
    donation_id INT AUTO_INCREMENT PRIMARY KEY,
    donation_number VARCHAR(20) UNIQUE NOT NULL,
    donor_id INT NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-') NOT NULL,
    units_donated INT DEFAULT 1 CHECK (units_donated BETWEEN 1 AND 2),
    donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    health_checkup BOOLEAN DEFAULT TRUE,
    hemoglobin_level DECIMAL(4,1),
    blood_pressure VARCHAR(20),
    temperature DECIMAL(4,1),
    collected_by VARCHAR(100),
    status ENUM('Collected', 'Tested', 'Approved', 'Rejected') DEFAULT 'Collected',
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE CASCADE,
    INDEX idx_donation_date (donation_date),
    INDEX idx_donor (donor_id)
);

-- 5. BLOOD TRANSFUSIONS TABLE
CREATE TABLE IF NOT EXISTS blood_transfusions (
    transfusion_id INT AUTO_INCREMENT PRIMARY KEY,
    transfusion_number VARCHAR(20) UNIQUE NOT NULL,
    request_id INT NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-') NOT NULL,
    units_transfused INT NOT NULL,
    transfusion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    performed_by VARCHAR(100),
    recipient_condition TEXT,
    outcome ENUM('Successful', 'Complications', 'Reaction') DEFAULT 'Successful',
    notes TEXT,
    FOREIGN KEY (request_id) REFERENCES blood_requests(request_id),
    INDEX idx_transfusion_date (transfusion_date)
);

-- 6. SYSTEM USERS TABLE (For Authentication)
CREATE TABLE IF NOT EXISTS system_users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('Admin', 'Staff', 'Doctor', 'Viewer') DEFAULT 'Staff',
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(15),
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================
-- INSERT SAMPLE DATA
-- ==============================================

-- Blood Inventory
INSERT INTO blood_inventory (blood_group, units_available, expiry_date) VALUES
('A+', 15, DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
('A-', 8, DATE_ADD(CURDATE(), INTERVAL 25 DAY)),
('B+', 12, DATE_ADD(CURDATE(), INTERVAL 28 DAY)),
('B-', 5, DATE_ADD(CURDATE(), INTERVAL 32 DAY)),
('O+', 25, DATE_ADD(CURDATE(), INTERVAL 35 DAY)),
('O-', 10, DATE_ADD(CURDATE(), INTERVAL 27 DAY)),
('AB+', 6, DATE_ADD(CURDATE(), INTERVAL 22 DAY)),
('AB-', 3, DATE_ADD(CURDATE(), INTERVAL 20 DAY));

-- System Users (password: 'password123')
INSERT INTO system_users (username, password_hash, full_name, role, email, phone) VALUES
('admin', '$2a$10$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Administrator', 'Admin', 'admin@bloodbank.com', '9999999999'),
('staff', '$2a$10$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Blood Bank Staff', 'Staff', 'staff@bloodbank.com', '8888888888'),
('doctor', '$2a$10$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Dr. Sharma', 'Doctor', 'doctor@bloodbank.com', '7777777777');

-- Sample Donors
INSERT INTO donors (donor_code, full_name, date_of_birth, age, gender, blood_group, weight_kg, phone, email, city, state, total_donations) VALUES
('DON2026001', 'Rajesh Sharma', '1985-03-15', 41, 'Male', 'O+', 72.5, '9876543210', 'rajesh@email.com', 'Mumbai', 'Maharashtra', 3),
('DON2026002', 'Priya Patel', '1992-07-22', 33, 'Female', 'A+', 58.0, '9876543211', 'priya@email.com', 'Delhi', 'Delhi', 2),
('DON2026003', 'Amit Kumar', '1988-11-30', 37, 'Male', 'B+', 80.0, '9876543212', 'amit@email.com', 'Bangalore', 'Karnataka', 5);

-- Sample Blood Requests
INSERT INTO blood_requests (request_number, patient_name, patient_age, patient_blood_group, units_requested, hospital_name, contact_person, contact_phone, urgency_level, status) VALUES
('REQ2026001', 'Ramesh Patil', 55, 'O+', 3, 'Apollo Hospital', 'Suresh Patil', '9988776655', 'Critical', 'Pending'),
('REQ2026002', 'Little Anjali', 7, 'AB-', 2, 'Fortis Hospital', 'Rajesh Kumar', '9988776656', 'Critical', 'Pending'),
('REQ2026003', 'Yogesh Desai', 42, 'B+', 4, 'Manipal Hospital', 'Yogesh Desai', '9988776657', 'Urgent', 'Pending');

-- Sample Donation Records
INSERT INTO donation_records (donation_number, donor_id, blood_group, units_donated, hemoglobin_level, collected_by) VALUES
('DON20260601001', 1, 'O+', 1, 14.5, 'Dr. Sharma'),
('DON20260601002', 2, 'A+', 1, 13.8, 'Dr. Patel'),
('DON20260601003', 3, 'B+', 2, 15.2, 'Dr. Sharma');

-- ==============================================
-- CREATE VIEWS FOR REPORTS
-- ==============================================

-- Donor Summary View
CREATE OR REPLACE VIEW donor_summary_view AS
SELECT 
    blood_group,
    COUNT(*) as total_donors,
    SUM(total_donations) as total_donations,
    AVG(total_donations) as avg_donations_per_donor
FROM donors
WHERE is_active = TRUE
GROUP BY blood_group;

-- Request Analytics View
CREATE OR REPLACE VIEW request_analytics_view AS
SELECT 
    patient_blood_group,
    COUNT(*) as total_requests,
    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approved,
    SUM(CASE WHEN status = 'Fulfilled' THEN 1 ELSE 0 END) as fulfilled,
    SUM(units_requested) as total_units_requested,
    SUM(units_fulfilled) as total_units_fulfilled
FROM blood_requests
GROUP BY patient_blood_group;

-- Monthly Statistics View
CREATE OR REPLACE VIEW monthly_stats_view AS
SELECT 
    DATE_FORMAT(donation_date, '%Y-%m') as month,
    COUNT(*) as donations_count,
    SUM(units_donated) as total_units,
    COUNT(DISTINCT donor_id) as unique_donors
FROM donation_records
WHERE donation_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
GROUP BY DATE_FORMAT(donation_date, '%Y-%m')
ORDER BY month DESC;