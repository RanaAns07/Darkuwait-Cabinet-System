import { useEffect, useState } from "react";
import { Configurator } from "../../components/Configurator";
import Sidebar from "../../components/Sidebar";
// import BottomBar from "../../components/Bottombar";
import { useBottomBarStore } from "../../store/bottomBarSlice";
import { useModelStore } from "../../store/modelSlice";
import Topbar from "../../components/Topbar";
import "./ConfigPanel.css";
import { MdMenu } from "react-icons/md";
const ConfigPanel = () => {
  const [toggleBtn, setToggleBtn] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const selectedMesh = useBottomBarStore((select) => select.selectedMesh);
  const clickOutline = useModelStore((select) => select.clickOutline);
  const isDoubleClickedModel = useModelStore((select) => select.isDoubleClickedModel);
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
      <div className={clickOutline.includes(true) ? "sidebarT active" : "sidebarT"}>
        <Topbar />
      </div>
      {/* <div className={isDoubleClickedModel !== false ? "sidebarB active" : "sidebarB"}> */}
      {/* <BottomBar selectedMesh={selectedMesh} /> */}
      {/* </div> */}

      <div
        className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"}
        onClick={onRightToggle}
      >
        <img src="/image/icon/cabinet.png" width={"100%"} />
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
