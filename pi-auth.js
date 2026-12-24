(function () {
  const PI_AUTH_ENDPOINT = "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
  let piSessionToken = null;
  let piVerifiedUser = null;

  function onIncompletePaymentFound(payment) {
    console.warn("Incomplete Pi payment found:", payment);
  }

  function setStatus(message) {
    const statusEl = document.getElementById("pi-auth-status");
    if (statusEl) {
      statusEl.textContent = message;
    }
  }

  async function signInWithPi() {
  const btn = document.getElementById("pi-login-btn");

  if (!window.Pi) {
    setStatus("Pi SDK غير محمّل بعد.");
    return;
  }

  try {
    if (btn) {
      btn.style.display = "none"; // إخفاء فوري عند الضغط
    }

    setStatus("جاري التهيئة...");
    await window.Pi.init({ version: "2.0" });

    setStatus("جاري المصادقة مع Pi...");
    const authResult = await window.Pi.authenticate(["username"], onIncompletePaymentFound);
    const accessToken = authResult && authResult.accessToken;

    if (!accessToken) {
      throw new Error("Missing accessToken");
    }

    setStatus("جاري التحقق من الجلسة...");
    const response = await fetch(PI_AUTH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken }),
    });

    if (!response.ok) {
      throw new Error("Auth failed: " + response.status);
    }

    const data = await response.json();
    piSessionToken = data.sessionToken || null;
    piVerifiedUser = data.user || null;

    const username = piVerifiedUser && piVerifiedUser.username ? piVerifiedUser.username : "Pi User";
    setStatus("تم الدخول: " + username);
  } catch (err) {
    console.error(err);
    setStatus("تعذر تسجيل الدخول.");
    if (btn) {
      btn.style.display = ""; // إعادة إظهار الزر ليتمكن من المحاولة مجدداً
    }
  }
}


      setStatus("جاري المصادقة مع Pi...");
      const authResult = await window.Pi.authenticate(["username"], onIncompletePaymentFound);
      const accessToken = authResult && authResult.accessToken;

      if (!accessToken) {
        throw new Error("Missing accessToken");
      }

      setStatus("جاري التحقق من الجلسة...");
      const response = await fetch(PI_AUTH_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken }),
      });

      if (!response.ok) {
        throw new Error("Auth failed: " + response.status);
      }

      const data = await response.json();
      piSessionToken = data.sessionToken || null;
      piVerifiedUser = data.user || null;

      const username = piVerifiedUser && piVerifiedUser.username ? piVerifiedUser.username : "Pi User";
      setStatus("تم الدخول: " + username);

      const btn = document.getElementById("pi-login-btn");
      if (btn) {
        btn.textContent = "Pi: " + username;
      }
    } catch (err) {
      console.error(err);
      setStatus("تعذر تسجيل الدخول.");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const btn = document.getElementById("pi-login-btn");
    if (btn) {
      btn.addEventListener("click", signInWithPi);
    }
  });

  window.piAuth = {
    signInWithPi,
    getSessionToken: () => piSessionToken,
    getUser: () => piVerifiedUser,
  };
})();
