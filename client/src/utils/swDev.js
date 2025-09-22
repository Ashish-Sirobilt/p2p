export default function swDev() {
  // In Vite, service worker lives at root after build
  const swUrl = "/sw.js";  

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register(swUrl)
      .then((res) => {
        console.log("SW Registered ✅", res);
      })
      .catch((err) => {
        console.error("SW Registration Failed ❌", err);
      });
  }
}