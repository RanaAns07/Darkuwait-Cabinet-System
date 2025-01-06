import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useGLTF } from "@react-three/drei";
import { useSideBarStore } from "../store/SideBarSlice";
import "./Sidebar.css";
function Sidebar() {
  const RenderButtons: any = () => {
    const setDraggedModel = useSideBarStore((select) => select.setDraggedModel);
    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(`models/cabinets/${id}.glb`);
      setDraggedModel(id);
    }
    return CABINET_ITEMS.map((item: any, index: any) => (
      <div className="cabinetItem mb-1 pt-4" key={index}>
        <div className="cabinetItemBody">
          <img
            src={`thumbnails/cabinets/${item.id}.jpg`}
            width="90%"
            onMouseDown={(event) => handleMouseDonwn(event, item.id)}
            onTouchStart={(event) => handleMouseDonwn(event, item.id)}
            className="cabbinetItemImg"
          />
        </div>
        <span style={{ color: "black", fontWeight: "bold", marginTop: "1vh" }}>
          description
        </span>
        <div className="cabinetDescription">
          <div>
            <b>{item.childObjInfo.shelves}</b>Shelve/
          </div>
          <div>
            <b>{item.childObjInfo.hanger}</b>Hanger
          </div>
        </div>
      </div>
    ));
  };
  return (
    <div className="cabinetItemContainer">
      <span className="sidebarRHeader mb-2">EACH DESIGN MATTERS</span>
      <div
        style={{
          boxShadow: "inset 0px 0px 12px 6px rgba(155, 152, 152, 0.6)",
          backgroundColor: "rgba(228, 225, 225, 0.438)",
          height: "60px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "lightgrey",
            bottom: "0",
            color: "black",
            right: "0px",
            height: "37px",
            width: "95%",
            fontSize: "22px",
            textAlign: "center",
            borderRadius: "40px",
          }}
        >
          <span className="sidebarCabinetTitle">DAR CABINETS</span>
        </div>
      </div>
      <RenderButtons />
    </div>
  );
}

export default Sidebar;
