import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useGLTF } from "@react-three/drei";
import { useSideBarStore } from "../store/SideBarSlice";
import "./Sidebar.css";
function Sidebar() {
  const RenderButtons: any = () => {
    const setDraggedModel = useSideBarStore((select: any) => select.setDraggedModel);
    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(`models/cabinets/${id}.glb`);
      setDraggedModel(id);
    }
    return CABINET_ITEMS.map((item: any, index: any) => (
      <div className="cabinetItem  pt-4" key={index}>
        <div className="cabinetItemBody">
          <img
            src={`thumbnails/cabinets/${item.id}.png`}
            width="90%"
            onMouseDown={(event) => handleMouseDonwn(event, item.id)}
            onTouchStart={(event) => handleMouseDonwn(event, item.id)}
            className="cabbinetItemImg"
          />
        </div>
        <span className="descriptionTitle">
          Description
        </span>
        <div className="cabinetDescription">
          <div>
            <b>{item.childObjInfo.Shelf}</b>Shelve/
          </div>
          <div>
            <b>{item.childObjInfo.Hanger}</b>Hanger
          </div>
        </div>
      </div>
    ));
  };
  return (
    <>
      <span className="sidebarRHeader ">EACH MODEL MATTERS</span>
      {/* <div
        style={{
          boxShadow: "inset 0px 0px 2px 2px rgba(155, 152, 152, 0.6)",
          backgroundColor: "rgba(255, 255, 255, 0.616)",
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
      </div> */}
      <div className="cabinetItemContainer">
        <RenderButtons />
      </div>
    </>
  );
}

export default Sidebar;
