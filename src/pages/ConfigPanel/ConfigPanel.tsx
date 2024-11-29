import React, { useState } from "react";
import { Configurator } from "../../components/Configurator";
import Sidebar from "../../components/Sidebar";

const ConfigPanel = () => {
  const [toggleBtn, setToggleBtn] = useState(false);
  return (
    <>
      <div
        className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"}
        onClick={() => setToggleBtn(!toggleBtn)}
      >
        <img src={"/image/icon/icon1.png"} width={30} />
      </div>
      <div>
        <Configurator />
      </div>
      <div className={toggleBtn ? "sidebarR active" : "sidebarR"}>
        <Sidebar />
      </div>
    </>
  );
};

export default ConfigPanel;
