const PI_AUTH_ENDPOINT = "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
let piSessionToken = null;
let piVerifiedUser = null;

function onIncompletePaymentFound(payment) {
  console.warn("Incomplete Pi payment found:", payment);
}

async function signInWithPi() {
  if (!window.Pi) {
    throw new Error("Pi SDK is not loaded.");
  }

  await window.Pi.init({ version: "2.0" });

  const authResult = await window.Pi.authenticate(["username"], onIncompletePaymentFound);
  const accessToken = authResult && authResult.accessToken;

  if (!accessToken) {
    throw new Error("Missing accessToken from Pi.authenticate.");
  }

  const response = await fetch(PI_AUTH_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken }),
  });

  if (!response.ok) {
    throw new Error(`App Studio auth failed with status ${response.status}`);
  }

  const data = await response.json();
  piSessionToken = data.sessionToken;
  piVerifiedUser = data.user; // نعتمد فقط على uid و username الراجعين من App Studio
  return data;
}
