const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const ADMIN_EMAIL = "admin@axion.demo";
const ADMIN_PASSWORD = "Admin123!";
const STORE_KEY = "axion_demo_users_v1";
const SESSION_KEY = "axion_demo_session_v1";

function getUsers(){ try{return JSON.parse(localStorage.getItem(STORE_KEY))||[]}catch{return []} }
function saveUsers(users){localStorage.setItem(STORE_KEY,JSON.stringify(users))}
function seedAdmin(){
  const users=getUsers();
  if(!users.some(u=>u.email===ADMIN_EMAIL)){
    users.unshift({id:"admin-demo",name:"AXION Administrator",email:ADMIN_EMAIL,password:ADMIN_PASSWORD,role:"admin",created:new Date().toISOString()});
    saveUsers(users);
  }
}
function currentUser(){const email=localStorage.getItem(SESSION_KEY);return getUsers().find(u=>u.email===email)||null}
function showPage(name){
  const user=currentUser();
  if(name==="dashboard"&&!user){name="login"}
  if(name==="admin"&&(!user||user.role!=="admin")){name="login";toast("Доступ только для администратора")}
  $$(".page").forEach(p=>p.classList.remove("active"));
  $("#page-"+name)?.classList.add("active");
  $$(".nav a").forEach(a=>a.classList.toggle("active",a.dataset.page===name));
  updateHeader();
  if(name==="dashboard")renderDashboard();
  if(name==="admin")renderAdmin();
  window.scrollTo({top:0,behavior:"smooth"});
}
function updateHeader(){
  const user=currentUser(),el=$("#topActions");
  if(!user){el.innerHTML='<button class="btn btn-ghost" data-page="login">Войти</button><button class="btn btn-primary" data-page="register">Создать аккаунт <span>↗</span></button>'}
  else if(user.role==="admin"){el.innerHTML='<button class="btn btn-ghost" data-page="admin">Админ-панель</button><button class="btn btn-primary" data-action="logout">Выйти</button>'}
  else{el.innerHTML='<button class="btn btn-ghost" data-page="dashboard">Мой кабинет</button><button class="btn btn-primary" data-action="logout">Выйти</button>'}
}
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function renderDashboard(){
  const u=currentUser();if(!u)return;
  $("#welcomeName").textContent=u.name.split(" ")[0];
  $("#profileName").textContent=u.name;$("#profileEmail").textContent=u.email;
  $("#profileAvatar").textContent=u.name.trim()[0].toUpperCase();
  $("#profileDate").textContent=new Date(u.created).toLocaleDateString("ru-RU");
}
function renderAdmin(){
  const users=getUsers();$("#userCount").textContent=users.length;
  $("#adminCount").textContent=users.filter(u=>u.role==="admin").length;
  $("#tableTotal").textContent=users.length+" записей";
  const q=($("#userSearch").value||"").toLowerCase();
  const filtered=users.filter(u=>(u.name+" "+u.email).toLowerCase().includes(q));
  $("#usersTable").innerHTML=filtered.map(u=>`<tr><td><div class="user-cell"><span class="user-dot">${escapeHtml(u.name[0].toUpperCase())}</span>${escapeHtml(u.name)}</div></td><td>${escapeHtml(u.email)}</td><td class="${u.role==="admin"?"role-admin":""}">${u.role==="admin"?"ADMIN":"USER"}</td><td>${new Date(u.created).toLocaleDateString("ru-RU")}</td><td>${u.role==="admin"?"—":`<button class="delete-btn" data-delete="${u.id}">Удалить</button>`}</td></tr>`).join("")||'<tr><td colspan="5">Ничего не найдено.</td></tr>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.addEventListener("click",e=>{
  const page=e.target.closest("[data-page]");
  if(page){e.preventDefault();showPage(page.dataset.page);$("#nav")?.classList.remove("open");return}
  const logout=e.target.closest('[data-action="logout"]');
  if(logout){localStorage.removeItem(SESSION_KEY);updateHeader();showPage("home");toast("Вы вышли из аккаунта");return}
  const del=e.target.closest("[data-delete]");
  if(del){const id=del.dataset.delete;if(confirm("Удалить этого пользователя из демо-системы?")){saveUsers(getUsers().filter(u=>u.id!==id));renderAdmin();toast("Пользователь удалён")}}
});
$("#registerForm").addEventListener("submit",e=>{
  e.preventDefault();const name=$("#regName").value.trim(),email=$("#regEmail").value.trim().toLowerCase(),password=$("#regPassword").value;
  const users=getUsers();$("#registerError").textContent="";
  if(users.some(u=>u.email===email)){$("#registerError").textContent="Этот email уже зарегистрирован.";return}
  users.push({id:"u-"+Date.now(),name,email,password,role:"user",created:new Date().toISOString()});saveUsers(users);localStorage.setItem(SESSION_KEY,email);showPage("dashboard");toast("Аккаунт успешно создан");
});
$("#loginForm").addEventListener("submit",e=>{
  e.preventDefault();const email=$("#loginEmail").value.trim().toLowerCase(),password=$("#loginPassword").value;
  const user=getUsers().find(u=>u.email===email&&u.password===password);
  if(!user){$("#loginError").textContent="Неверный email или пароль.";return}
  $("#loginError").textContent="";localStorage.setItem(SESSION_KEY,email);showPage(user.role==="admin"?"admin":"dashboard");toast("Вход выполнен");
});
$("#userSearch").addEventListener("input",renderAdmin);
$("#menuBtn").addEventListener("click",()=>$(".nav").classList.toggle("open"));
seedAdmin();updateHeader();
if(currentUser())showPage(currentUser().role==="admin"?"admin":"dashboard");