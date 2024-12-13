import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useGLTF } from "@react-three/drei";
import { useProductStore } from "../store";
function Sidebar() {
  const RenderButtons: any = () => {
    const setDraggedModel = useProductStore((select) => select.setDraggedModel);
    function handleMouseDonwn(event: any, id: string) {
      useGLTF.preload(`models/cabinets/${id}.glb`);
      setDraggedModel(id);
    }
    return CABINET_ITEMS.map((item, index) => (
      <div className="cabinetItem mb-1 pt-4" key={index}>
        <div className="cabinetItemBody">
          <img
            src={`thumbnails/cabinets/${item.id}.jpg`}
            width="90%"
            onMouseDown={(event) => handleMouseDonwn(event, item.id)}
            className="cabbinetItemImg"
          />
        </div><span style={{ color: "black", fontWeight: "bold", marginTop: "10px" }}>description</span>
        <div className="cabinetDescription">
          <div>
            <b>{item.childObjInfo.shelves}</b>Shelve/
          </div>
          <div>
            <b>{item.childObjInfo.hanger}</b>Hanger
          </div>
        </div>
      </div>
      // <div className=" mb-3" key={item.id} style={{display:"flex", justifyContent:"center", width:"100%"}}>
      //   <div className="mb-2">
      //     <span style={{ fontSize: "18px", color: " #e6e6e6" }}>{item.name}</span>
      //   </div>
      //   <img
      //     src={`thumbnails/cabinets/${item.id}.jpg`}

      //     onMouseDown={(event) => handleMouseDonwn(event, item.id)}
      //     style={{ borderRadius: "8%", width:"90%" }}
      //   />
      // </div>
    ));
  };
  return (
    <div className="cabinetItemContainer">
      <span className="sidebarRHeader mb-2">EACH DEIGN MATTERS</span>
      <div style={{ boxShadow: "inset 0px 0px 12px 6px rgba(155, 152, 152, 0.6)", backgroundColor: "rgba(228, 225, 225, 0.438)", height: "60px", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div style={{ backgroundColor: "lightgrey", bottom: "0", color: "black", right: "0px", height: "37px", width: "95%", fontSize: "22px", textAlign: "center", borderRadius: "40px" }}>
          <span style={{ display: "flex", justifyContent: "center", alignItems: "flex-end" }}>DAR CABINETS</span>
        </div>
      </div>
      <RenderButtons />
    </div >
  );
}

export default Sidebar;
