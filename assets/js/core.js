async function loadHeader() {

  const [headerResponse, statusResponse] = await Promise.all([
    fetch("/assets/parts/header.html"),
    fetch("/assets/status.json")
  ]);

  if (!headerResponse.ok) {
    throw new Error("Unable to load header-part.html");
  }

  if (!statusResponse.ok) {
    throw new Error("Unable to load status.json");
  }

  const html = await headerResponse.text();
  const status = await statusResponse.json();

  const header = document.querySelector(".app-header");

  header.innerHTML = html;

  const versionElement = header.querySelector("#appVersion");

  if (versionElement) {
    versionElement.textContent = 'Version ' + status.version ?? "";
  }

}

async function loadTabs() {

  const response = await fetch("/assets/parts/tabs.html");

  if (!response.ok) {
    throw new Error("Unable to load tabs.html");
  }

  document.querySelector(".app-tabs").innerHTML = await response.text();

  const tabs = document.querySelectorAll(".app-tab");

  tabs.forEach((tab, index) => {
    setTimeout(() => {
      tab.classList.add("tab-loaded");
    }, index * 80);
  });

  const currentScript = document.querySelector('script[src*="core.js"]');
  const activeTab = currentScript?.dataset.tab;

  if (!activeTab) {
    return;
  }

  const active = document.querySelector(`.app-tab[data-tab="${activeTab}"]`);

  if (active) {
    active.classList.add("active");
  }

}

async function loadFooter() {

  const response = await fetch("/assets/parts/footer.html");

  if (!response.ok) {
    throw new Error("Unable to load footer-part.html");
  }

  document.querySelector(".app-footer").innerHTML = await response.text();

}

function updateFooter(text, cssClass = "") {

  const status = document.querySelector(".footer-status");

  if (!status) {
    return;
  }

  status.className = "footer-status";

  if (cssClass) {
    status.classList.add(cssClass);
  }

  status.textContent = text;

}

document.addEventListener("DOMContentLoaded", async () => {
  loadHeader();
  loadTabs();
  loadFooter();
});

function showTSuccess(message) {
  showToast(message, 'success');
}

function showTError(message) {
  showToast(message, 'error');
}

function showTWarning(message) {
  showToast(message, 'warning');
}

function showToast(message, type = 'success', position = 'top-end') {

  const icon = (type === 'danger' ? 'error' : type);
  const bg = (icon === 'error' ? '#dc3545' : '#198754');

  Swal.fire({
    toast: true,
    position,
    icon,
    title: message,
    showConfirmButton: false,
    background: bg,
    color: '#fff',
    timer: 8000,
    timerProgressBar: true,
    customClass: {icon: 'swal-white-icon'},
    showClass: {popup: 'animate__animated animate__fadeInDown'},
    hideClass: {popup: 'animate__animated animate__fadeOut'},
    didOpen: (toast) => {
      toast.style.cursor = 'pointer';
      toast.addEventListener('click', () => {
        Swal.close();
      });

    }
  });

}