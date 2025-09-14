const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.json());

// MySQL database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'ROOT',
    password: '12345', // Replace with your MySQL password
    database: 'university_db'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Create students table if not exists
db.query(`
    CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        student_id VARCHAR(20) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        enrollment_date DATE NOT NULL
    )
`, (err) => {
    if (err) console.error('Error creating table:', err);
});

// Create a new student
app.post('/students', (req, res) => {
    const { first_name, last_name, student_id, email, enrollment_date } = req.body;
    
    if (!first_name || !last_name || !student_id || !email || !enrollment_date) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'INSERT INTO students (first_name, last_name, student_id, email, enrollment_date) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [first_name, last_name, student_id, email, enrollment_date], (err, result) => {
        if (err) {
            console.error('Error creating student:', err);
            return res.status(500).json({ error: 'Error creating student' });
        }
        res.status(201).json({ message: 'Student created', id: result.insertId });
    });
});

// Get all students
app.get('/students', (req, res) => {
    db.query('SELECT * FROM students', (err, results) => {
        if (err) {
            console.error('Error fetching students:', err);
            return res.status(500).json({ error: 'Error fetching students' });
        }
        res.json(results);
    });
});

// Get a single student by ID
app.get('/students/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM students WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error fetching student:', err);
            return res.status(500).json({ error: 'Error fetching student' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(results[0]);
    });
});

// Update a student
app.put('/students/:id', (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, student_id, email, enrollment_date } = req.body;
    
    if (!first_name || !last_name || !student_id || !email || !enrollment_date) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'UPDATE students SET first_name = ?, last_name = ?, student_id = ?, email = ?, enrollment_date = ? WHERE id = ?';
    db.query(query, [first_name, last_name, student_id, email, enrollment_date, id], (err, result) => {
        if (err) {
            console.error('Error updating student:', err);
            return res.status(500).json({ error: 'Error updating student' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student updated' });
    });
});

// Delete a student
app.delete('/students/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM students WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error('Error deleting student:', err);
            return res.status(500).json({ error: 'Error deleting student' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted' });
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
