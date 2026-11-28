const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Temporary Data Storage (In-Memory)
let users = [];
let blogs = [];

// Home Route
app.get('/', (req, res) => {
    res.send('MyBlog Backend Server is Running');
});

// API 1: User Registration
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const userExists = users.find(user => user.email === email);
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const newUser = { id: users.length + 1, name, email, password };
    users.push(newUser);

    res.status(201).json({ message: 'User Registered Successfully', user: newUser });
});

// API 2: User Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const user = users.find(user => user.email === email && user.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Invalid Email or Password' });
    }

    res.json({ message: 'Login Successful', user: { id: user.id, name: user.name, email: user.email } });
});

// API 3: Create Blog
app.post('/api/blogs', (req, res) => {
    const { title, content, author } = req.body;

    if (!title || !content) {
        return res.status(400).json({ message: 'Title and Content are required' });
    }

    const newBlog = { id: blogs.length + 1, title, content, author, date: new Date() };
    blogs.push(newBlog);

    res.status(201).json({ message: 'Blog Created Successfully', blog: newBlog });
});

// API 4: Get All Blogs
app.get('/api/blogs', (req, res) => {
    res.json(blogs);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});