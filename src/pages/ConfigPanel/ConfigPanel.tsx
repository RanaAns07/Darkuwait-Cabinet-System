import { useEffect, useLayoutEffect, useState } from "react";
import { Configurator } from "../../components/Configurator";
import Sidebar from "../../components/Sidebar";
import { useBottomBarStore } from "../../store/bottomBarSlice";
import { useModelStore } from "../../store/modelSlice";
import Topbar from "../../components/Topbar";
import "./ConfigPanel.css";
import { CiRuler } from "react-icons/ci";
import { useConfiguratorStore } from "../../store/configuratorSlice";

const ConfigPanel = () => {
  const [toggleBtn, setToggleBtn] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const selectedMesh = useBottomBarStore((select: any) => select.selectedMesh);
  const clickOutline = useModelStore((select: any) => select.clickOutline);
  const isDoubleClickedModel = useModelStore((select: any) => select.isDoubleClickedModel);
  const setIsClickRoom = useConfiguratorStore((select: any) => select.setIsClickRoom);
  const isClickRoom = useConfiguratorStore((select: any) => select.isClickRoom);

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
  const onRightToggle = () => {
    setToggleBtn(!toggleBtn);
  };

  return (
    <>
      <div className={clickOutline.includes(true) ? "sidebarT active" : "sidebarT"} >
        <Topbar />
      </div>

      <div
        className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"}
        onClick={onRightToggle}
      >
        <img src="/image/icon/cabinet.png" width={"100%"} />
      </div>

      <div className="left-sidebar-container">
        <Configurator />
      </div>

      <div className={toggleBtn ? "sidebarR active" : "sidebarR"}>
        <Sidebar />
      </div>

      {!isClickRoom && (<div className={" roomSizeBtn "} >
        <CiRuler
          size={50}
          onClick={() => setIsClickRoom(!isClickRoom)}
        />
      </div>)}
    </>
  );
};

export default ConfigPanel;
