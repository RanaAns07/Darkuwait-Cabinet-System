import { useModelStore } from "../store/modelSlice";
import { useBottomBarStore } from "../store/bottomBarSlice";
import { useTopBarStore } from "../store/topBarSlice";
import { URLs } from "../const/urls";
function Topbar() {
  let droppedModel = useModelStore((select) => select.droppedModel);
  const setDroppedModel = useModelStore((select) => select.setDroppedModel);
  const selectedMesh: any = useBottomBarStore((select) => select.selectedMesh);
  const setIsDeleted = useTopBarStore((select) => select.setIsDeleted);
  const setClickOutline = useModelStore((select) => select.setClickOutline);
  const setClickedModel = useModelStore((select) => select.setClickedModel);
  const handleClickDelBtn = () => {
    droppedModel = droppedModel.filter((model: any) => model.position !== selectedMesh.position);
    setClickedModel(null);
    const formattedArray = Array(droppedModel.length).fill(false);
    setClickOutline(formattedArray);
    setIsDeleted(true);
    setDroppedModel(droppedModel);
  }
  return (
    <div >
      <img src={URLs.DELETE_ICON} alt="delete" width={"80px"} onClick={handleClickDelBtn} style={{ cursor: "pointer" }} />
    </div >
  );
}

export default Topbar;
