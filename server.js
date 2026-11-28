const jwt = require('jsonwebtoken');
const SECRET = 'kadir-secret-123';

// Check Token
function verifyToken(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) return res.status(401).json({ error: 'Login karo pehle' });
    try {
        const decoded = jwt.verify(token.split(' ')[1], SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ error: 'Token kharab hai' });
    }
}

const express = require('express');
const cors = require('cors');
const supabase = require('./supabase');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.send('MyBlog Backend With Database is Running');
});

// Register User - Save to Database
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    const { data, error } = await supabase.from('users').insert([{ name, email, password }]).select();
    if (error) return res.status(400).json({ message: error.message });
    res.status(201).json({ message: 'User Registered Successfully', user: data[0] });
});

// Login User - Check From Database
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const { data: user } = await supabase.from('users').select('*').eq('email', email).eq('password', password).single();

    if (!user) return res.json({ error: 'Galat email/password' });

    const token = jwt.sign({ email: user.email, name: user.name }, SECRET, { expiresIn: '1d' });
    res.json({ message: 'Login ho gaya', token: token, user: user });
});

// Create Blog - Save to Database
// app.post('/api/blogs', async (req, res) => {
//     const { title, content, author, category } = req.body;
//     if (!title || !content) return res.status(400).json({ message: 'Title and Content are required' });
//     const { data, error } = await supabase.from('blogs').insert([{ title, content, author, category }]).select();
//     if (error) return res.status(400).json({ message: error.message });
//     res.status(201).json({ message: 'Blog Created Successfully', blog: data[0] });
// });

//Get All Blogs WITH Search + Category Filter
app.post('/api/blogs', verifyToken, async (req, res) => {
    const { title, content, category } = req.body;
    const { data, error } = await supabase.from('blogs').insert([{
        title, content, category,
        author: req.user.name,
        author_email: req.user.email
    }]).select();
    if (error) return res.status(400).json({ message: error.message });
    res.status(201).json({ message: 'Blog Created Successfully', blog: data[0] });
});

app.get('/api/blogs', verifyToken, async (req, res) => {
    const { data } = await supabase.from('blogs').select('*').order('id', { ascending: false });
    res.json(data || []);
});

app.get('/api/blogs', verifyToken, async (req, res) => {
    const { data } = await supabase.from('blogs').select('*').eq('author_email', req.user.email).order('id', { ascending: false });
    res.json(data);
});

// Get Single Blog - For Details Page
app.get('/api/blogs/:id', async (req, res) => {
    const { data, error } = await supabase.from('blogs').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ message: 'Blog Not Found' });
    res.json(data);
});

// Update Blog
app.put('/api/blogs/:id', async (req, res) => {
    const { title, content, category } = req.body;
    const { data, error } = await supabase.from('blogs').update({ title, content, category }).eq('id', req.params.id).select().single();
    if (error) return res.status(400).json({ message: error.message });
    res.json({ message: 'Blog Updated Successfully', blog: data });
});

// Delete Blog
app.delete('/api/blogs/:id', async (req, res) => {
    const { error } = await supabase.from('blogs').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ message: error.message });
    res.json({ message: 'Blog Deleted Successfully' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});