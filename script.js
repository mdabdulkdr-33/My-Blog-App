const API = 'https://my-blog-app-delta-two.vercel.app/api';

// Register
async function registerUser(event) {
  event.preventDefault();
  let name = document.getElementById("regName").value;
  let email = document.getElementById("regEmail").value;
  let pass = document.getElementById("regPass").value;
  const res = await fetch(API + '/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name, email: email, password: pass })
  });
  const data = await res.json();
  if (data.user) {
    alert("Registration Successfully!");
    window.location.href = "login.html";
  } else {
    alert(data.message);
  }
}

// Login
function loginUser(event) {
  event.preventDefault();
  let email = document.getElementById("loginEmail").value;
  let pass = document.getElementById("loginPass").value;
  fetch(API + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email, password: pass })
  })
  .then(res => res.json())
  .then(data => {
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      alert("Login successfully!!");
      window.location.href = "dashboard.html";
    } else {
      alert("Wrong Email and Password!!");
    }
  });
}

// create Blog
async function saveBlog(event) {
  event.preventDefault();
  let title = document.getElementById("blogTitle").value;
  let content = document.getElementById("blogContent").value;
  let category = document.getElementById("blogCategory") ? document.getElementById("blogCategory").value : 'General';
  let token = localStorage.getItem("token");
  if (!token) { alert("Pehle Login karo!"); window.location.href = "login.html"; return; }

  let res = await fetch(API + '/blogs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ title, content, category })
  });
  let data = await res.json();
  if (res.ok) {
    alert("Published Your Blog!!");
    window.location.href = "dashboard.html";
  } else {
    alert(data.message || "Publish nahi hua!");
  }
}

// Dashboard
async function loadBlogsFromDB() {
  let blogBox = document.getElementById("myBlogs");
  if (!blogBox) return;

  // Welcome naam sahi se
  let user = JSON.parse(localStorage.getItem("user") || "{}");
  let welcome = document.getElementById("welcomeText");
  if (welcome) welcome.innerText = "Welcome " + (user.name || "User") + "!";

  let token = localStorage.getItem("token");
  let search = document.getElementById("searchInput") ? document.getElementById("searchInput").value : '';
  let category = document.getElementById("categoryFilter") ? document.getElementById("categoryFilter").value : 'All';
  let url = API + '/blogs?';
  if (search) url += `search=${encodeURIComponent(search)}&`;
  if (category && category !== 'All') url += `category=${encodeURIComponent(category)}`;

  let res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + token } });
  let blogs = await res.json();

  if (!Array.isArray(blogs) || !blogs.length) {
    blogBox.innerHTML = "<p>Empty Blog! You can click Create Blog.</p>";
    return;
  }
  blogBox.innerHTML = "";
  blogs.forEach(function(blog) {
    blogBox.innerHTML += `
      <div class='blog-card'>
        <small>${blog.category || 'General'} | By ${blog.author || 'User'}</small>
        <h3>${blog.title}</h3>
        <p>${blog.content}</p>
        <button onclick="editBlog('${blog.id}')">Edit</button>
        <button onclick="deleteBlog('${blog.id}')" style="background:red">Delete</button>
      </div>`;
  });
}

async function deleteBlog(id) {
  if (!confirm("Delete this blog?")) return;
  let token = localStorage.getItem("token");
  let res = await fetch(API + '/blogs/' + id, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
  let data = await res.json();
  alert(data.message);
  loadBlogsFromDB();
}

function editBlog(id) { window.location.href = "edit.html?id=" + id; }

async function loadEditBlog() {
  let idInput = document.getElementById("editId");
  if (!idInput) return;
  let id = new URLSearchParams(window.location.search).get('id');
  idInput.value = id;
  let token = localStorage.getItem("token");
  let res = await fetch(API + '/blogs/' + id, { headers: { 'Authorization': 'Bearer ' + token } });
  let blog = await res.json();
  document.getElementById("blogTitle").value = blog.title;
  document.getElementById("blogContent").value = blog.content;
  if (document.getElementById("blogCategory")) document.getElementById("blogCategory").value = blog.category || 'General';
}

async function updateBlog(event) {
  event.preventDefault();
  let id = document.getElementById("editId").value;
  let title = document.getElementById("blogTitle").value;
  let content = document.getElementById("blogContent").value;
  let category = document.getElementById("blogCategory") ? document.getElementById("blogCategory").value : 'General';
  let token = localStorage.getItem("token");
  let res = await fetch(API + '/blogs/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ title, content, category })
  });
  let data = await res.json();
  alert(data.message);
  if (res.ok) window.location.href = "dashboard.html";
}

loadBlogsFromDB();
loadEditBlog();