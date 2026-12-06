
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const app = document.querySelector('#app');

function showMessage(message) {
  document.querySelector('#message').textContent = message;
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
          <button id="loginTab">LOGIN</button>
          <button id="registerTab">REGISTER</button>
        </div>

        <form id="authForm">
          <input id="name" placeholder="Full Name" hidden>
          <input id="email" type="email" placeholder="Email Address" required>
          <input id="password" type="password"
            placeholder="Password (minimum 8 characters)" required minlength="8">
          <button class="primary" type="submit" id="submitBtn">LOGIN</button>
        </form>

        <button id="guestBtn" class="guest">CONTINUE AS GUEST</button>
        <button id="resendBtn" class="guest" type="button">RESEND VERIFICATION EMAIL</button>
        <button id="resendBtn" class="guest" type="button">RESEND VERIFICATION EMAIL</button>
        <p id="message" role="status"></p>
      </section>
    </main>
  `;

  let register = false;

  const name = document.querySelector('#name');
  const submit = document.querySelector('#submitBtn');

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

    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;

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

  document.querySelector('#guestBtn').onclick = () => {
    app.innerHTML = `
      <main class="card">
        <h1>Guest Dashboard</h1>
        <p>Guest access selected.</p>
        <p>APK building will be enabled after the secure build service is connected.</p>
        <button class="primary" onclick="location.reload()">Back</button>
      </main>
    `;
 
  document.querySelector('#resendBtn').onclick = async () => {
    const email = document.querySelector('#email').value.trim();

    if (!email) {
      showMessage('Please enter your email address first.');
      return;
    }

    const button = document.querySelector('#resendBtn');
    button.disabled = true;

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      });

      if (error) throw error;

      showMessage('Verification email sent. Please check your inbox and spam folder.');
    } catch (error) {
      showMessage(error.message);
    } finally {
      button.disabled = false;
    }
  };
 };
}

async function showDashboard() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return render();

  document.querySelector('#resendBtn').onclick = async () => {
    const email = document.querySelector('#email').value.trim();

    if (!email) {
      showMessage('Please enter your email address first.');
      return;
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email
    });

    if (error) {
      showMessage(error.message);
    } else {
      showMessage('Verification email sent. Please check your inbox and spam folder.');
    }
  };

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  if (error) {
    app.innerHTML = `
      <main class="card">
        <h2>Account loaded</h2>
        <p>Profile setup is pending. Please contact the administrator.</p>
        <button id="logout" class="primary">LOGOUT</button>
      </main>
    `;
  } else {
    app.innerHTML = `
      <main class="card">
        <h1>ZIP2APK AI</h1>
        <h2>Welcome ${profile.full_name || user.email}</h2>
        <p>Account type: ${profile.role}</p>
        <p>Your account is connected successfully.</p>
        <p>Real Android Build Service will be connected in the next stage.</p>
        <button id="logout" class="primary">LOGOUT</button>
      </main>
    `;
  }

  document.querySelector('#logout').onclick = async () => {
    await supabase.auth.signOut();
    render();
  };
}

render();

supabase.auth.getSession().then(({ data }) => {
  if (data.session) showDashboard();
});
