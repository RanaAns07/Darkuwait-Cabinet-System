import React, { useEffect, useState } from "react";
import { Configurator } from "../../components/Configurator";
import Sidebar from "../../components/Sidebar";
import BottomBar from "../../components/Bottombar";
import { useProductStore } from "../../store";
import Topbar from "../../components/Topbar";
import "./ConfigPanel.css";
import { MdMenu } from "react-icons/md";
const ConfigPanel = () => {
  const [toggleBtn, setToggleBtn] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const selectedMesh = useProductStore((select) => select.selectedMesh);
  const clickOutline = useProductStore((select) => select.clickOutline);
  const isDoubleClickedModel = useProductStore((select) => select.isDoubleClickedModel);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth < 680);
    }

    window.addEventListener("resize", handleResize);

    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [setIsMobile]);

  const onToggle = () => {
    if (!isActive) setToggleBtn(false);
    setIsActive(!isActive);
  };

  const onRightToggle = () => {
    if (!toggleBtn) setIsActive(false);
    setToggleBtn(!toggleBtn);
  };

  return (
    <>
      <div className={clickOutline.includes(true) ? "sidebarT active" : "sidebarT"}>
        <Topbar />
      </div>
      <div className={isDoubleClickedModel !== false ? "sidebarB active" : "sidebarB"}>
        <BottomBar selectedMesh={selectedMesh} />
      </div>

      <div
        className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"}
        onClick={onRightToggle}
      >
        <MdMenu size={25} />
      </div>
      <div>
        <Configurator isActive={isActive} onToggle={onToggle} />
      </div>
      <div className={toggleBtn ? "sidebarR active" : "sidebarR"}>
        <Sidebar />
      </div>
    </>
  );
};

export default ConfigPanel;
