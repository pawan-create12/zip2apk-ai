
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const app = document.querySelector('#app');
const BUCKET = 'android-projects';

function showMessage(message) {
  const box = document.querySelector('#message');
  if (box) box.textContent = message;
}

function render() {
  app.innerHTML = `
    <header>
      <h2>ZIP2APK <span>AI</span></h2>
      <p>Upload ZIP. Fix Errors. Build APK.</p>
    </header>

    <main>
      <section class="card">
        <h1>Welcome</h1>
        <p>Create your account or sign in</p>

        <div class="tabs">
          <button id="loginTab" type="button">LOGIN</button>
          <button id="registerTab" type="button">REGISTER</button>
        </div>

        <form id="authForm">
          <input id="name" placeholder="Full Name" hidden>
          <input id="email" type="email"
            placeholder="Email Address" required>
          <input id="password" type="password"
            placeholder="Password (minimum 8 characters)"
            required minlength="8">

          <button class="primary" type="submit" id="submitBtn">
            LOGIN
          </button>
        </form>

        <button id="resendBtn" class="guest" type="button">
          RESEND VERIFICATION EMAIL
        </button>

        <button id="guestBtn" class="guest" type="button">
          CONTINUE AS GUEST
        </button>

        <p id="message" role="status"></p>
      </section>
    </main>
  `;

  let register = false;

  const name = document.querySelector('#name');
  const emailInput = document.querySelector('#email');
  const passwordInput = document.querySelector('#password');
  const submit = document.querySelector('#submitBtn');
  const resendBtn = document.querySelector('#resendBtn');

  document.querySelector('#loginTab').onclick = () => {
    register = false;
    name.hidden = true;
    name.required = false;
    submit.textContent = 'LOGIN';
    showMessage('');
  };

  document.querySelector('#registerTab').onclick = () => {
    register = true;
    name.hidden = false;
    name.required = true;
    submit.textContent = 'CREATE ACCOUNT';
    showMessage('');
  };

  document.querySelector('#authForm').onsubmit = async (event) => {
    event.preventDefault();
    submit.disabled = true;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {
      if (register) {
        const fullName = name.value.trim();

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName }
          }
        });

        if (error) throw error;

        showMessage(
          data.session
            ? 'Account created successfully.'
            : 'Account created. Please verify your email.'
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        await showDashboard();
      }
    } catch (error) {
      showMessage(error.message);
    } finally {
      submit.disabled = false;
    }
  };

  resendBtn.onclick = async () => {
    const email = emailInput.value.trim();

    if (!email) {
      showMessage('Enter your registered email first.');
      return;
    }

    resendBtn.disabled = true;

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      });

      if (error) throw error;

      showMessage('Verification email requested. Check inbox and spam.');
    } catch (error) {
      showMessage(error.message);
    } finally {
      resendBtn.disabled = false;
    }
  };

  document.querySelector('#guestBtn').onclick = () => {
    app.innerHTML = `
      <main class="card">
        <h1>Guest Dashboard</h1>
        <p>Guest access selected.</p>
        <p>Guest ZIP upload will be added in a later stage.</p>
        <button id="backBtn" class="primary" type="button">BACK</button>
      </main>
    `;

    document.querySelector('#backBtn').onclick = render;
  };
}

async function showDashboard() {
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    render();
    return;
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  app.innerHTML = `
    <header>
      <h2>ZIP2APK <span>AI</span></h2>
      <p>Upload ZIP. Fix Errors. Build APK.</p>
    </header>

    <main>
      <section class="card">
        <h1 id="welcomeText">Welcome</h1>
        <p id="accountType">USER</p>

        <h2>Upload Android Project</h2>
        <p>Select your Android project ZIP file.</p>

        <input id="zipFile" type="file" accept=".zip,application/zip">

        <button id="uploadBtn" class="primary" type="button">
          UPLOAD ZIP
        </button>

        <p id="message" role="status"></p>

        <p id="buildStatus">
          APK build engine is not connected yet.
        </p>

        <button id="logout" class="guest" type="button">
          LOGOUT
        </button>
      </section>
    </main>
  `;

  document.querySelector('#welcomeText').textContent =
    'Welcome ' + (profile?.full_name || user.email || 'User');

  document.querySelector('#accountType').textContent =
    'Account type: ' + (profile?.role || 'USER');

  if (error) {
    showMessage('Profile details are still being prepared.');
  }

  document.querySelector('#uploadBtn').onclick = async () => {
    const fileInput = document.querySelector('#zipFile');
    const button = document.querySelector('#uploadBtn');
    const file = fileInput.files[0];

    if (!file) {
      showMessage('Please select a ZIP file first.');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.zip')) {
      showMessage('Only ZIP files are allowed.');
      return;
    }

    const maxSize = 100 * 1024 * 1024;

    if (file.size > maxSize) {
      showMessage('File size must be 100 MB or less.');
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${user.id}/${Date.now()}-${safeName}`;

    button.disabled = true;
    showMessage('Uploading ZIP file...');

    try {
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: 'application/zip'
        });

      if (uploadError) throw uploadError;

      showMessage('ZIP uploaded successfully!');
      document.querySelector('#buildStatus').textContent =
        'Your ZIP is stored securely. APK build engine is not connected yet.';
    } catch (uploadError) {
      showMessage('Upload failed: ' + uploadError.message);
    } finally {
      button.disabled = false;
    }
  };

  document.querySelector('#logout').onclick = async () => {
    await supabase.auth.signOut();
    render();
  };
}

render();

supabase.auth.getSession().then(({ data, error }) => {
  if (!error && data.session) {
    showDashboard();
  }
});
