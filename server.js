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
    const { data, error } = await supabase.from('users').select('*').eq('email', email).eq('password', password).single();
    if (error || !data) return res.status(401).json({ message: 'Invalid Email or Password' });
    res.json({ message: 'Login Successful', user: { id: data.id, name: data.name, email: data.email } });
});

// Create Blog - Save to Database
app.post('/api/blogs', async (req, res) => {
    const { title, content, author, category } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and Content are required' });
    const { data, error } = await supabase.from('blogs').insert([{ title, content, author, category }]).select();
    if (error) return res.status(400).json({ message: error.message });
    res.status(201).json({ message: 'Blog Created Successfully', blog: data[0] });
});

//Get All Blogs WITH Search + Category Filter
app.get('/api/blogs', async (req, res) => {
    const { search, category } = req.query;
    let query = supabase.from('blogs').select('*').order('created_at', { ascending: false });
    if (category && category !== 'All') {
        query = query.eq('category', category);
    }
    if (search) {
        query = query.ilike('title', `%${search}%`);
    }
    const { data, error } = await query;
    if (error) return res.status(400).json({ message: error.message });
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