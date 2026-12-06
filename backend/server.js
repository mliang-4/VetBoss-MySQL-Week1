const express = require('express');
const db = require('./db');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
// root route - confirms the server is running
app.get('/', (req, res) => {
  res.send('Backend is running with MySQL');
});

// GET /students - returns all students from MySQL
app.get('/students', (req, res) => {
  const sql = 'SELECT * FROM students';
  db.query(sql, (error, results) => {
    if (error) {
      console.error('Error getting students:', error);
      return res.status(500).json({ error: 'Failed to get students' });
    }
    res.json(results);
  });
});

// POST /students - receive new student data and insert into MySQL
app.post('/students', (req, res) => {
    const {first_name, last_name, grade_level} = req.body;

// VALIDATION - Reject if any field is missing
    if (!first_name || !last_name || !grade_level) {
        return response.status(400).json({
            error: 'first_name, last_name, and grade_level are required'
        });
    }

    const sql = 'INSERT INTO students (first_name, last_name, grade_level) VALUES (?, ?, ?)';

    db.query(sql, [first_name, last_name, grade_level], (error, results) => {
        if (error) {
            console.error('Error adding student:', error);
            return res.status(500).json({ error: 'Failed to add student'});
        }

        res.status(201).json({
            message: 'Student added successfully',
            studentId: results.insertId
        });
    });
});

// POST /users - create a new user account
app.post('/users', (req, res) => {
  const { first_name, last_name, email, password } = req.body;

  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json ({
      error: 'first_name, last_name, email, and password are required'
    });
  }

  if (password.length < 8) {
    return res.status(400).json ({
      error: 'Password must be at least 8 characters long'
    });
  }

  const specialChar = /[!@#$%]/;
  if (!specialChar.test(password)) {
    return res.status(400).json ({
      error: 'Password must include at least 1 character: ! @ # $ %'
    });
  }

  const sql = 'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)';

  db.query(sql, [first_name, last_name, email, password], (error, results) => { 
    if (error) {
      console.error('Error creating user:', error);
      return res.status(500).json({
        error: 'Failed to create user'
      });
    }
    res.status(201).json({
      message: 'User created successfully',
      userId: results.insertId
    });
  });
});

// GET /users - returns all users (password excluded)
app.get('/users', (req, res) => {
  const sql = 'SELECT id, first_name, last_name, email FROM users';
  db.query(sql, (error, results) => {
    if (error) return res.status(500).json({error: 'Failed to get users'});
    res.json(results);
  });
});

// POST  /login - checks emails and password against the users table
app.post('/login', (req, res) => {
  const {email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json ({error: 'Email and password are required'});
  }

  const sql = 'SELECT * FROM users WHERE email = ?';

  db.query(sql, [email], (error, results) => {
    if (error) {
      console.error('Login query error:', error);
      return res.status(500).json ({error: 'Something went wrong'});
    }

    if (results.length === 0) {
      return res.status(401).json ({error: 'Invalid email or password'});
    }

    const user = results[0];

    if (user.password !== password) {
      return res.status(401).json ({error: 'Invalid email or password'});
    }

    //Step 5: Login successful - return name so frontend can update the navbar
    res.status(201).json ({
      message: 'Login successful',
      first_name: user.first_name,
      last_name: user.last_name
    });
  });
});

// GET /classes - returns all classes from MySQL
app.get('/classes', (req, res) => {
  const sql = 'SELECT * FROM classes';
  db.query(sql, (error, results) => {
    if (error) {
      console.error('Error getting classes:', error);
      return res.status(500).json({ error: 'Failed to get classes' });
    }
    res.json(results);
  });
});

// GET /enrollments - returns join data (student name + class name)
app.get('/enrollments', (req, res) => {
  const sql = `
    SELECT
      students.first_name,
      students.last_name,
      classes.class_name,
      classes.teacher_name
    FROM enrollments
    JOIN students ON enrollments.students_id = students.id
    JOIN classes ON enrollments.class_id = classes.id
  `;
  db.query(sql, (error, results) => {
    if (error) {
      console.error('Error getting enrollments:', error);
      return res.status(500).json({ error: 'Failed to get enrollments' });
    }
    res.json(results);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});