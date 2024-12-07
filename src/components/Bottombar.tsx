import { useProductStore } from "../store";
import { objectPrice } from '../config/price';
const BottomBar = (props: any) => {
  const selectedMaterial = useProductStore((select) => select.selectedMaterial);
  const setSelectedMaterial = useProductStore((select) => select.setSelectedMaterial);
  const price = useProductStore((select) => select.price);
  const setPrice = useProductStore((select) => select.setPrice);
  
  const setPiceFormat = (material: string, object: string) => {
    for (let i = 0; i < price.categories.length; i++) {
      if (material === price.categories[i].category) {
        if (object === "Door") 
          price.categories[i].components.doors++;
        if (object === "Frame") 
          price.categories[i].components.frame++;
        if (object === "Shelf") 
          price.categories[i].components.shelves++;
        if (object === "Drawer") 
          price.categories[i].components.drawers++;
      }
    }
    setPrice(price);
  }
  const RenderButtons: any = () => {
    return (
      <div className="col ml-3" style={{ display: "flex", justifyContent: "space-around" }} >
        <img
          src={"/FabricLeather/FabricLeatherBuffaloRustic001_AO_1K.jpg"}
          className={selectedMaterial === "Atlas" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
          width={130}
          onClick={() => {
            setSelectedMaterial("Atlas");
            const temp: any = objectPrice;
            // setPrice({ ...price, [props.selectedMesh]: temp[props.selectedMesh].price.atlas });
            setPiceFormat
          }}
        />
        <img
          src={"/Wood/Wood005_2K_Color.jpg"}
          className={selectedMaterial === "Eagger" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
          width={130}
          onClick={() => {
            const temp: any = objectPrice;
            setSelectedMaterial("Eagger");
            // setPrice({ ...price, [props.selectedMesh]: temp[props.selectedMesh].price.eagger });
            setPiceFormat
          }}
        />
        <img
          src={"/FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg"}
          className={selectedMaterial === "Cleaf" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
          width={130}
          onClick={() => {
            const temp: any = objectPrice;
            setSelectedMaterial("Cleaf");
            // setPrice({ ...price, [props.selectedMesh]: temp[props.selectedMesh].price.cleaf });
            setPiceFormat
          }}
        />
        < img
          src={"/Glass/glass.jpg"}
          className={selectedMaterial === "Glass" ? 'buttonColor buttonColorSelected' : 'buttonColor'}
          width={130}
          onClick={() => {
            const temp: any = objectPrice;
            setSelectedMaterial("Glass");
            // setPrice({ ...price, [props.selectedMesh]: temp[props.selectedMesh].price.glass });
            setPiceFormat
          }}
        />
      </div>
    )
  };
  return (
    <>
      <div>
        <h2>{props.selectedMesh}</h2>
        <RenderButtons />
      </div>
    </>
  );
}

export default BottomBar;
