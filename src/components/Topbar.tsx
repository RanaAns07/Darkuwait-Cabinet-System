import { CABINET_ITEMS } from "../config/cabinetConfig";
import { useProductStore } from "../store";
import { URL } from "../const/urls";
function Topbar() {
  let droppedModel = useProductStore((select) => select.droppedModel);
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const selectedMesh: any = useProductStore((select) => select.selectedMesh);
  const cabinetWidthScopeArray0: any = useProductStore((select) => select.cabinetWidthScopeArray0);
  const setCabinetWidthScopeArray0 = useProductStore((select) => select.setCabinetWidthScopeArray0);
  const cabinetWidthScopeArray1: any = useProductStore((select) => select.cabinetWidthScopeArray1);
  const setCabinetWidthScopeArray1 = useProductStore((select) => select.setCabinetWidthScopeArray1);
  const cabinetWidthScopeArray2: any = useProductStore((select) => select.cabinetWidthScopeArray2);
  const setCabinetWidthScopeArray2 = useProductStore((select) => select.setCabinetWidthScopeArray2);
  const cabinetWidthScopeArray3: any = useProductStore((select) => select.cabinetWidthScopeArray3);
  const setCabinetWidthScopeArray3 = useProductStore((select) => select.setCabinetWidthScopeArray3);
  const setIsDeleted = useProductStore((select) => select.setIsDeleted);
  const isDeleted = useProductStore((select) => select.isDeleted);
  const setClickOutline = useProductStore((select) => select.setClickOutline);
  const clickOutline = useProductStore((select) => select.clickOutline);
  const setClickedModel = useProductStore((select) => select.setClickedModel);

  const handleClickDelBtn = () => {

    droppedModel = droppedModel.filter((model: any) => model.position !== selectedMesh.position);
    const selectedModelWidth: any = CABINET_ITEMS.find((cabinet: any) => cabinet.id === selectedMesh.id)?.width
    // if (selectedMesh.rotation[1] === 0) {         // in case of face wall
    //   const tempScope0 = cabinetWidthScopeArray0.filter((item: any) => item.min !== selectedMesh.position[0] - selectedModelWidth / 2)
    //   setCabinetWidthScopeArray0(tempScope0);
    // }
    // if (selectedMesh.rotation[1] === 180 * Math.PI / 180) {
    //   const tempScope1 = cabinetWidthScopeArray1.filter((item: any) => item.min !== selectedMesh.position[0] - selectedModelWidth / 2)
    //   setCabinetWidthScopeArray1(tempScope1);
    // }
    // if (selectedMesh.rotation[1] === 90 * Math.PI / 180) {
    //   const tempScope2 = cabinetWidthScopeArray2.filter((item: any) => item.min !== selectedMesh.position[2] - selectedModelWidth / 2)
    //   setCabinetWidthScopeArray2(tempScope2);
    // }
    // if (selectedMesh.rotation[1] === -90 * Math.PI / 180) {
    //   const tempScope3 = cabinetWidthScopeArray3.filter((item: any) => item.min !== selectedMesh.position[2] - selectedModelWidth / 2)
    //   setCabinetWidthScopeArray3(tempScope3);
    // }
    setClickedModel(null);
    const formattedArray = Array(droppedModel.length).fill(false);
    setClickOutline(formattedArray);
    setIsDeleted(true);
    // const tempScope0 = cabinetWidthScopeArray0.filter((item: any) => !selectedMesh.position.includes((item.min + item.max) / 2))
    // const tempScope1 = cabinetWidthScopeArray1.filter((item: any) => !selectedMesh.position.includes((item.min + item.max) / 2))
    // const tempScope2 = cabinetWidthScopeArray2.filter((item: any) => !selectedMesh.position.includes((item.min + item.max) / 2))
    // const tempScope3 = cabinetWidthScopeArray3.filter((item: any) => !selectedMesh.position.includes((item.min + item.max) / 2))
    // setCabinetWidthScopeArray1(tempScope1);
    // const gapsTemp: any = gaps.filter((gap: any) => {
    //   return (gap.xmin === (selectedMesh.position[0] + selectedModelWidth / 2) || gap.xmax === (selectedMesh.position[0] - selectedModelWidth / 2))
    // }
    // );
    // const newgapMax = Math.max(gapsTemp[0].xmin, gapsTemp[0].xmax, gapsTemp[1].xmin, gapsTemp[1].xmax)
    // const newgapMin = Math.min(gapsTemp[0].xmin, gapsTemp[0].xmax, gapsTemp[1].xmin, gapsTemp[1].xmax)
    // const newGap = { xmin: newgapMin, xmax: newgapMax };
    // gaps = gaps.filter((gap: any) => gap !== gapsTemp[0] && gap !== gapsTemp[1]);
    // gaps = [...gaps, newGap];
    // setGaps(gaps);
    setDroppedModel(droppedModel);

  }

  return (
    <div >
      <img src={URL.DELETE_ICON} alt="delete" width={"80px"} onClick={handleClickDelBtn} style={{ cursor: "pointer" }} />
    </div >
  );
}

export default Topbar;
