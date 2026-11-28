function registerUser(event) {
  event.preventDefault();
  let name = document.getElementById("regName").value;
  let email = document.getElementById("regEmail").value;
  let pass = document.getElementById("regPass").value;

  localStorage.setItem("userName", name);
  localStorage.setItem("userEmail", email);
  localStorage.setItem("userPass", pass);

  alert("Registration Successfully!!");
  window.location.href = "login.html";
}

function loginUser(event) {
  event.preventDefault();
  let email = document.getElementById("loginEmail").value;
  let pass = document.getElementById("loginPass").value;

  let savedEmail = localStorage.getItem("userEmail");
  let savedPass = localStorage.getItem("userPass");

  if (email == savedEmail && pass == savedPass) {
    alert("Login successfully!!");
    window.location.href = "dashboard.html";
  } else {
    alert("Wrong Email and Password!!");
  }
}

async function saveBlog(event) {
  event.preventDefault();
  let title = document.getElementById("blogTitle").value;
  let content = document.getElementById("blogContent").value;
  let category = document.getElementById("blogCategory") ? document.getElementById("blogCategory").value : 'General';
  let author = localStorage.getItem("userName") || "User";

  let res = await fetch('http://localhost:5000/api/blogs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title, content: content, category: category, author: author })
  });
  let data = await res.json();

  alert("Published Your Blog!!");
  window.location.href = "dashboard.html";
}

let blogBox = document.getElementById("myBlogs");
if (blogBox) {
  let blogs = JSON.parse(localStorage.getItem("blogs")) || [];
  let name = localStorage.getItem("userName") || "User";
  document.getElementById("welcomeText").innerText = "Welcome " + name + "!";

  if (blogs.length == 0) {
    blogBox.innerHTML = "<p>Empty Blog! You can click Create Blog.</p>";
  } else {
    blogs.forEach(function(blog) {
      blogBox.innerHTML += "<div class='blog-card'><h3>" + blog.title + "</h3><p>" + blog.content + "</p></div>";
    });
  }
}

//CRUD : Update / Delete / Search / Filter
const API = 'http://localhost:5000/api';

async function loadBlogsFromDB() {
  let blogBox = document.getElementById("myBlogs");
  if (!blogBox) return;

  let search = document.getElementById("searchInput") ? document.getElementById("searchInput").value : '';
  let category = document.getElementById("categoryFilter") ? document.getElementById("categoryFilter").value : 'All';

  let url = API + '/blogs?';
  if (search) url += `search=${encodeURIComponent(search)}&`;
  if (category) url += `category=${encodeURIComponent(category)}`;

  let res = await fetch(url);
  let blogs = await res.json();

  if (!blogs.length) {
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
  let res = await fetch(API + '/blogs/' + id, { method: 'DELETE' });
  let data = await res.json();
  alert(data.message);
  loadBlogsFromDB();
}

function editBlog(id) {
  window.location.href = "edit.html?id=" + id;
}

async function loadEditBlog() {
  let idInput = document.getElementById("editId");
  if (!idInput) return;
  let id = new URLSearchParams(window.location.search).get('id');
  idInput.value = id;
  let res = await fetch(API + '/blogs/' + id);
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

  let res = await fetch(API + '/blogs/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content, category })
  });
  let data = await res.json();
  alert(data.message);
  if (res.ok) window.location.href = "dashboard.html";
}

loadBlogsFromDB();
loadEditBlog();