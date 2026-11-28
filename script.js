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

function saveBlog(event) {
  event.preventDefault();
  let title = document.getElementById("blogTitle").value;
  let content = document.getElementById("blogContent").value;

  let blogs = JSON.parse(localStorage.getItem("blogs")) || [];
  blogs.push({ title: title, content: content });
  localStorage.setItem("blogs", JSON.stringify(blogs));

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