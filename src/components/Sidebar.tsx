import Accordion from "react-bootstrap/Accordion";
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
    return CABINET_ITEMS.map((item) => (
      <div className="row mb-3" key={item.id} >
        <div className="mb-2">
           <span style={{fontSize:"18px", color:" #e6e6e6",  fontFamily:"serif"}}>{item.name}</span>
        </div>
        <img
          src={`thumbnails/cabinets/${item.id}.jpg`}
          width="90%"
          onMouseDown={(event) => handleMouseDonwn(event, item.id)}
          style={{borderRadius:"10%"}}
        />
      </div>
    ));
  };
  return (
    <>
      <Accordion data-bs-theme={"dark"} defaultActiveKey="0">
        <Accordion.Item eventKey="0">
          <Accordion.Header><span className="sidebarRHeader">Cabinet models</span></Accordion.Header>
          <Accordion.Body>
            <RenderButtons />
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </>
  );
}

export default Sidebar;
