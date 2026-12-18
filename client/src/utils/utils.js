import { io } from "socket.io-client";

export const robotConnect = (statusRef, btnRef) => {
  statusRef.current.innerHTML = "Connected";

  statusRef.current.classList.contains("text-alert-yellow")
    ? statusRef.current.classList.replace(
        "text-alert-yellow",
        "text-alert-green"
      )
    : statusRef.current.classList.replace("text-alert-red", "text-alert-green");

  btnRef.current.innerHTML = "Disconnect";
  btnRef.current.disabled = false;

  btnRef.current.classList.contains("bg-alert-green")
    ? btnRef.current.classList.replace("bg-alert-green", "bg-alert-red")
    : btnRef.current.classList.replace("bg-alert-yellow", "bg-alert-red");
};

export const robotConnecting = (statusRef, btnRef) => {
  statusRef.current.innerHTML = "Connecting";

  statusRef.current.classList.contains("text-alert-red")
    ? statusRef.current.classList.replace("text-alert-red", "text-alert-yellow")
    : statusRef.current.classList.replace(
        "text-alert-green",
        "text-alert-yellow"
      );

  btnRef.current.innerHTML = "Connecting";
  btnRef.current.disabled = true;
  btnRef.current.classList.add("disabled:bg-alert-yellow");

  btnRef.current.classList.contains("bg-alert-green")
    ? btnRef.current.classList.replace("bg-alert-green", "bg-alert-yellow")
    : btnRef.current.classList.replace("bg-alert-red", "bg-alert-yellow");
};

export const robotDisconnect = (statusRef, btnRef) => {
  statusRef.current.innerHTML = "Disconnected";
  statusRef.current.classList.contains("text-alert-green")
    ? statusRef.current.classList.replace("text-alert-green", "text-alert-red")
    : statusRef.current.classList.replace(
        "text-alert-yellow",
        "text-alert-red"
      );

  btnRef.current.innerHTML = "Connect";
  btnRef.current.disabled = false;

  btnRef.current.classList.contains("bg-alert-yellow")
    ? btnRef.current.classList.replace("bg-alert-yellow", "bg-alert-green")
    : btnRef.current.classList.replace("bg-alert-red", "bg-alert-green");
};

export const dummy_random = (num) => {
  let result = "";

  // Loop to generate characters for the specified length
  for (let i = 0; i < 1; i++) {
    if (num == 0) {
      result += "g";
      result += Math.floor(Math.random() * 3) + 1;
    } else {
      result += "f";
      if (num == 1) {
        result += Math.floor(Math.random() * 6) + 1;
      } else if (num == 2) {
        result += Math.floor(Math.random() * 2) + 7;
      }
    }
  }
  return result;
};

const serverUrl =
  import.meta.env.VITE_SERVER_URL ||
  `http://${window.location.hostname}:41234`;

export const socket = io(serverUrl, {
  timeout: 1000,
  autoConnect: true,
});
