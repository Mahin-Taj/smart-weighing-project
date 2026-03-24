const params = new URLSearchParams(window.location.search);
const machine = params.get("machine");
const statusEl = document.getElementById("status");

if (!machine) {
    statusEl.textContent = "Invalid QR ❌";
    statusEl.style.color = "red";
} else {
    statusEl.textContent = `Activating ${machine}...`;

    fetch(`/trigger?machine=${machine}`)
        .then(res => res.json())
        .then(data => {
            statusEl.textContent = data.status;
            statusEl.style.color = "green";
        })
        .catch(err => {
            statusEl.textContent = "Activation Failed ❌";
            statusEl.style.color = "red";
            console.error(err);
        });
}