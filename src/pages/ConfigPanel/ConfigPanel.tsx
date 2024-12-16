import React, { useState } from "react";
import { Configurator } from "../../components/Configurator";
import Sidebar from "../../components/Sidebar";
import BottomBar from "../../components/Bottombar";
import { useProductStore } from "../../store";
import Topbar from "../../components/Topbar";
import "./ConfigPanel.css";
const ConfigPanel = () => {
  const [toggleBtn, setToggleBtn] = useState(false);
  const selectedMesh = useProductStore((select) => select.selectedMesh);

  return (
    <>
      <div className={selectedMesh !== "null" ? "sidebarT active" : "sidebarT"}>
        <Topbar />
      </div>
      <div className={selectedMesh !== "null" ? "sidebarB active" : "sidebarB"}>
        <BottomBar selectedMesh={selectedMesh} />
      </div>
      <div
        className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"}
        onClick={() => setToggleBtn(!toggleBtn)}
      >
        <img src={"/image/icon/icon1.png"} width={25} />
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
