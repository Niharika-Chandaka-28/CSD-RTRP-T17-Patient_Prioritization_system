CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INT NOT NULL,
    symptoms TEXT NOT NULL,
    heart_rate INT NOT NULL,
    oxygen_level INT NOT NULL,
    blood_pressure_sys INT NOT NULL,
    blood_pressure_dia INT NOT NULL,
    priority_level ENUM('High', 'Medium', 'Low') NOT NULL,
    status ENUM('Waiting', 'In Treatment', 'Completed') DEFAULT 'Waiting',
    arrival_time DATETIME DEFAULT CURRENT_TIMESTAMP
);
