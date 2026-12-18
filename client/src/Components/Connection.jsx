import { useState, useEffect } from "react";

const Connection = () => {
  const [changeConnection, setChangeConnection] = useState("multicast");
  const [ip, setIp] = useState("");
  const [port, setPort] = useState("");

  // Ambil data dari localStorage saat component pertama kali render atau saat changeConnection berubah
  useEffect(() => {
    const currentPrefix =
      changeConnection === "multicast" ? "multicast" : "refbox";
    const savedIp = localStorage.getItem(`${currentPrefix}_ip`) || "";
    const savedPort = localStorage.getItem(`${currentPrefix}_port`) || "";
    setIp(savedIp);
    setPort(savedPort);
  }, [changeConnection]);

  const inputHandler = (e, type) => {
    const value = e.target.value;
    const key = `${changeConnection}_${type}`;

    if (type === "ip") {
      setIp(value);
    } else if (type === "port") {
      setPort(value);
    }

    // Simpan ke localStorage langsung (tanpa delay, bisa kamu sesuaikan)
    localStorage.setItem(key, value);
  };

  const changeConnectionHandler = () => {
    setChangeConnection((prev) =>
      prev === "multicast" ? "refbox" : "multicast"
    );
  };

  return (
    <div className="p-4 rounded-md h-fit bg-bg-light">
      <div className="flex items-center justify-between">
        <h4 className="text-xl font-bold">
          {changeConnection === "multicast"
            ? "Multicast Address"
            : "Refbox Address"}
        </h4>
        <button
          className="px-1 py-1 text-xs bg-blue-700 border-0 rounded-md hover:bg-gray-500 text-bg-thin disabled:text-bg-thin"
          onClick={changeConnectionHandler}
        >
          Change Connection
        </button>
      </div>

      <div className="flex flex-col gap-2 mt-2">
        <label htmlFor="ip" className="flex justify-between">
          IP
          <input
            id="ip"
            className="pl-3 rounded-sm"
            name="ip"
            value={ip}
            onChange={(e) => inputHandler(e, "ip")}
          />
        </label>
        <label htmlFor="port" className="flex justify-between">
          Port
          <input
            id="port"
            className="pl-3 rounded-sm"
            name="port"
            value={port}
            onChange={(e) => inputHandler(e, "port")}
          />
        </label>
      </div>
    </div>
  );
};

export default Connection;
