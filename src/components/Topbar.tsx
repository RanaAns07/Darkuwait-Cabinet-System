import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useGLTF } from "@react-three/drei";
import { useProductStore } from "../store";
import { URL } from "../const/urls";
function Topbar() {

  let droppedModel = useProductStore((select) => select.droppedModel);
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const selectedMesh: any = useProductStore((select) => select.selectedMesh);
  const setGaps = useProductStore((select) => select.setGaps);
  let gaps: any = useProductStore((select) => select.gaps);

  const handleClickDelBtn = () => {
    console.log(droppedModel, selectedMesh);
    droppedModel = droppedModel.filter((model: any) => model.position !== selectedMesh.position);
    const selectedModelWidth: any = CABINET_ITEMS.find((cabinet) => cabinet.id === selectedMesh.id)?.width
    const gapsTemp: any = gaps.filter((gap: any) => {
      return (gap.xmin === (selectedMesh.position[0] + selectedModelWidth / 2) || gap.xmax === (selectedMesh.position[0] - selectedModelWidth / 2))
    }
    );
    const newgapMax = Math.max(gapsTemp[0].xmin, gapsTemp[0].xmax, gapsTemp[1].xmin, gapsTemp[1].xmax)
    const newgapMin = Math.min(gapsTemp[0].xmin, gapsTemp[0].xmax, gapsTemp[1].xmin, gapsTemp[1].xmax)
    const newGap = { xmin: newgapMin, xmax: newgapMax };
    console.log("gaps temp: ", gapsTemp);
    console.log("new gap: ", newGap);
    gaps = gaps.filter((gap: any) => gap !== gapsTemp[0] && gap !== gapsTemp[1]);
    gaps = [...gaps, newGap];
    console.log("gaps: ", gaps);

    setGaps(gaps);
    setDroppedModel(droppedModel);
  }

  return (
    <div className="">
      <img src={URL.DELETE_ICON} alt="delete" width={"80px"} onClick={handleClickDelBtn} style={{ cursor: "pointer" }} />
    </div >
  );
}

export default Topbar;
