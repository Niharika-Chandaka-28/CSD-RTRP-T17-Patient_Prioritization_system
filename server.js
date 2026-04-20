const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const calculatePriority = require('./priorityCalculator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend UI files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// 1. GET /api/patients - Fetch active queue sorted by priority High > Medium > Low
app.get('/api/patients', async (req, res) => {
    try {
        const query = `
            SELECT * FROM patients 
            WHERE status != 'Completed'
            ORDER BY 
                CASE priority_level
                    WHEN 'High' THEN 1
                    WHEN 'Medium' THEN 2
                    WHEN 'Low' THEN 3
                    ELSE 4
                END,
                arrival_time ASC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching patients:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// 2. POST /api/patients - Admit new patient and automatically calculate priority
app.post('/api/patients', async (req, res) => {
    try {
        const { name, age, symptoms, heart_rate, oxygen_level, blood_pressure_sys, blood_pressure_dia } = req.body;
        
        // Calculate the priority classification based on vitals automatically
        const priority_level = calculatePriority({
            heart_rate, oxygen_level, blood_pressure_sys, blood_pressure_dia
        });

        const query = `
            INSERT INTO patients 
            (name, age, symptoms, heart_rate, oxygen_level, blood_pressure_sys, blood_pressure_dia, priority_level)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const [result] = await db.query(query, [
            name, age, symptoms, heart_rate, oxygen_level, blood_pressure_sys, blood_pressure_dia, priority_level
        ]);

        res.status(201).json({ message: 'Patient added successfully', id: result.insertId, priority: priority_level });
    } catch (error) {
        console.error('Error adding patient:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// 3. PUT /api/patients/:id - Update patient status (Waiting -> In Treatment)
app.put('/api/patients/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const query = `UPDATE patients SET status = ? WHERE id = ?`;
        const [result] = await db.query(query, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Patient not found' });
        }
        res.json({ message: 'Status updated successfully' });
    } catch (error) {
        console.error('Error updating patient:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// 4. DELETE /api/patients/:id - Remove a record altogether
app.delete('/api/patients/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `DELETE FROM patients WHERE id = ?`;
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Patient not found' });
        }
        res.json({ message: 'Patient removed' });
    } catch (error) {
        console.error('Error deleting patient:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running.
-> Direct APIs at http://localhost:${PORT}/api/patients
-> Dashboard visual UI at http://localhost:${PORT}/ `);
});
