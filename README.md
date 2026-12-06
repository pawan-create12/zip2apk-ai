# zip2apk-ai
Smart ZIP to APK Builder

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ZIP2APK AI - ZIP to APK Builder</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;background:#0b1020;color:#fff}
header{padding:22px 7%;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #26304b}
.logo{font-size:25px;font-weight:bold;color:#60a5fa}
.logo span{color:#fff}
button{cursor:pointer;border:0;border-radius:9px;padding:12px 20px;font-weight:bold}
.lang{background:#26304b;color:white}
main{max-width:1050px;margin:55px auto;padding:20px}
.hero{text-align:center;margin-bottom:40px}
.hero h1{font-size:42px;margin:10px}
.hero h1 span{color:#60a5fa}
.hero p{color:#b8c2d8;line-height:1.7}
.roles{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:#151e34;border:1px solid #34415e;border-radius:16px;padding:25px;text-align:center}
.card h2{font-size:21px}
.card p{color:#b8c2d8;min-height:45px;line-height:1.5}
.primary{background:#2563eb;color:white;width:100%;margin-top:12px}
.card:hover{border-color:#60a5fa}
.panel{margin-top:30px;background:#151e34;padding:28px;border-radius:16px;border:1px solid #34415e}
.panel h2{margin-top:0}
.upload{border:2px dashed #64748b;border-radius:12px;padding:30px;text-align:center;color:#cbd5e1}
.upload input{max-width:100%;margin-top:15px}
.notice{color:#fbbf24;font-size:14px;line-height:1.6}
footer{text-align:center;padding:30px;color:#8290aa}
@media(max-width:650px){
.roles{grid-template-columns:1fr}
.hero h1{font-size:31px}
main{margin:25px auto}
}
</style>
</head>
<body>
<header>
<div class="logo">ZIP2APK <span>AI</span></div>
<button class="lang" onclick="toggleLang()">हिंदी / English</button>
</header>

<main>
<section class="hero">
<h1>Upload ZIP. <span>Fix Errors.</span> Build APK.</h1>
<p id="intro">Your smart Android project analysis and APK building platform.</p>
</section>

<section class="roles">
<div class="card">
<h2>👑 ADMIN</h2>
<p>Manage users, projects, builds and platform settings.</p>
<button class="primary" onclick="selectRole('ADMIN')">Admin Login</button>
</div>
<div class="card">
<h2>👤 USER</h2>
<p>Create an account and manage your own APK builds.</p>
<button class="primary" onclick="selectRole('USER')">User Login / Register</button>
</div>
<div class="card">
<h2>🚀 GUEST USER</h2>
<p>Try the basic ZIP project analysis without registration.</p>
<button class="primary" onclick="selectRole('GUEST')">Continue as Guest</button>
</div>
</section>

<section class="panel" id="login">
<h2 id="loginTitle">Welcome to ZIP2APK AI</h2>
<p id="loginText">Select your account type above to continue.</p>
<div id="loginArea"></div>
</section>

<section class="panel">
<h2>📦 Android ZIP Project Upload</h2>
<div class="upload">
<p>Select your Android Studio project ZIP file</p>
<input type="file" id="zipFile" accept=".zip">
<p id="fileName">No file selected</p>
<button class="primary" onclick="checkZip()">Check ZIP File</button>
</div>
<p class="notice">Note: This initial version is only the interface. Real Android compilation, APK signing, authentication and secure cloud building will be connected in later stages. It will not generate fake APK files.</p>
</section>
</main>

<footer>ZIP2APK AI © 2026 | Smart Android Build Platform</footer>

<script>
let hindi=false;
function toggleLang(){
hindi=!hindi;
document.getElementById('intro').textContent=hindi?
'Android प्रोजेक्ट की जाँच और APK बनाने का स्मार्ट प्लेटफॉर्म।':
'Your smart Android project analysis and APK building platform.';
}
function selectRole(role){
document.getElementById('loginTitle').textContent=role+' LOGIN';
const area=document.getElementById('loginArea');
if(role==='GUEST'){
document.getElementById('loginText').textContent='Guest mode selected. Basic project analysis will be available after backend setup.';
area.innerHTML='<p>Guest access selected. Secure guest service is not connected yet.</p>';
}else{
document.getElementById('loginText').textContent='Authentication will be connected in the next stage.';
area.innerHTML='<p>'+role+' sign-in is not active yet. Please wait for backend setup.</p>';
}
}
document.getElementById('zipFile').addEventListener('change',function(){
document.getElementById('fileName').textContent=this.files.length?this.files[0].name:'No file selected';
});
function checkZip(){
const f=document.getElementById('zipFile').files[0];
if(!f){alert('Please select a ZIP file first.');return;}
if(!f.name.toLowerCase().endsWith('.zip')){alert('Please select a ZIP file.');return;}
alert('ZIP selected successfully. Actual Android project analysis will be added in the next stage.');
}
</script>
</body>
</html>
