const express = require('express');
const sql = require('mssql'); 
const app = express();
app.use(express.static('public'));
const axios = require('axios');

app.use(express.json()); 

// --- DATABASE CONFIGURATION (Windows Authentication) ---
const dbConfig = {
    user: 'society_admin',
    password: 'Society@123',
    server: 'LAPTOP-8P78ISCV',
    database: 'SocietyDB',
    options: {
        encrypt: false, 
        trustServerCertificate: true
    }
};

// Database connect test
sql.connect(dbConfig).then(() => {
    console.log("Database se connection kamyab ho gaya! ✅");
}).catch(err => {
    console.log("Database connection fail ho gaya ❌");
    console.log(err.message); // Error ki wajah batayega
});

// ---------------- APIs ----------------

// 1. API: Naya Student Register karne ke liye (POST)
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const pool = await sql.connect(dbConfig);
        
        // Data ko database mein save karein
        await pool.request()
            .input('name', sql.VarChar, name)
            .input('email', sql.VarChar, email)
            .input('password', sql.VarChar, password)
            .query('INSERT INTO Users (Name, Email, Password) VALUES (@name, @email, @password)');
            
        res.send("Student kamyabi se register ho gaya! ✅");
    } catch (err) {
        res.status(500).send("Error aya: " + err.message);
    }
});

// 2. API: Sab Societies dekhne ke liye (GET)
app.get('/api/societies', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query('SELECT * FROM Societies');
        res.json(result.recordset); // Data JSON format mein frontend ko bhejega
    } catch (err) {
        res.status(500).send("Error aya: " + err.message);
    }
});
// 3. API: Nayi Society add karne ke liye (POST)
app.post('/api/add-society', async (req, res) => {
    try {
        const { societyName, description } = req.body;
        const pool = await sql.connect(dbConfig);
        
        await pool.request()
            .input('SocietyName', sql.VarChar, societyName)
            .input('Description', sql.VarChar, description)
            .query('INSERT INTO Societies (SocietyName, Description) VALUES (@SocietyName, @Description)');
            
        res.send("Society kamyabi se add ho gayi! ✅");
    } catch (err) {
        res.status(500).send("Error aya: " + err.message);
    }
});

// Ek chota test API
app.get('/', (req, res) => {
    res.send('Backend aur Database connect karne ki koshish chal rahi hai.');
});
// 4. API: AI se recommendation lene ke liye
app.post('/api/recommend', async (req, res) => {
    try {
        const { interest } = req.body;
        
        // Python AI server ko request bhejna
        const aiResponse = await axios.post('http://127.0.0.1:5000/recommend', {
            interest: interest
        });
        
        // AI ka jawab frontend ko bhejna
        res.json(aiResponse.data);
    } catch (err) {
        res.status(500).send("AI Error: " + err.message);
    }
});
// Server start
app.listen(3000, () => {
    console.log('Server chal raha hai: http://localhost:3000');
});