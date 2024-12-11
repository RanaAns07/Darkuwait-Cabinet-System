import { useProductStore } from "../store";
import { objectPrice } from "../config/price";
const BottomBar = (props: any) => {
  const selectedMaterial = useProductStore((select) => select.selectedMaterial);
  const setSelectedMaterial = useProductStore(
    (select) => select.setSelectedMaterial
  );
  const price = useProductStore((select) => select.price);
  const setPrice = useProductStore((select) => select.setPrice);
  const setIsSelectedMaterial = useProductStore(
    (select) => select.setIsSelectedMaterial
  );
  const isSelectedMaterial = useProductStore(
    (select) => select.isSelectedMaterial
  );
  const isclickedMaterialCategory = useProductStore(
    (select) => select.isclickedMaterialCategory
  );
  const setIsclickedMaterialCategory = useProductStore(
    (select) => select.setIsclickedMaterialCategory
  );
  const selectedMesh = useProductStore((select) => select.selectedMesh);

  const setPriceFormat = (material: string, object: string) => {
    for (let i = 0; i < price.categories.length; i++) {
      let compareMaterial;
      switch (material) {
        case "Atlas":
          compareMaterial = "A";
          break;
        case "Eagger":
          compareMaterial = "B";
          break;
        case "Cleaf":
          compareMaterial = "C";
          break;
        default:
          break;
      }

      if (compareMaterial === price.categories[i].category) {
        if (object === "Door") price.categories[i].components.doors++;
        if (object === "Frame") price.categories[i].components.frame++;
        if (object === "Shelf") price.categories[i].components.shelves++;
        if (object === "Drawer") price.categories[i].components.drawers++;
      }
    }
    setPrice(price);
  };
  const RenderButtons: any = () => {
    return (
      <div
        className="bottombarCategoryItem ml-3"
      >
        {isclickedMaterialCategory !== "" &&
          [...Array(20)].map((item, index) => {
            // console.log(
            //   item,
            //   index,
            //   `/texture/${isclickedMaterialCategory}/${isclickedMaterialCategory} (${
            //     index + 1
            //   }).jpg`
            // );
            return (
              <div key={index}>
                <img
                  src={`/texture/${isclickedMaterialCategory}/${isclickedMaterialCategory} (${index + 1
                    }).jpg`}
                  className={
                    selectedMaterial ===
                      `${isclickedMaterialCategory} (${index + 1})`
                      ? "buttonColor buttonColorSelected"
                      : "buttonColor"
                  }
                  width={60}
                  height={60}
                  onClick={() => {
                    setSelectedMaterial(
                      `${isclickedMaterialCategory} (${index + 1})`
                    );
                    const temp: any = objectPrice;
                    // setPrice({
                    //   ...price,
                    //   [props.selectedMesh]:
                    //     temp[props.selectedMesh].price.atlas,
                    // });
                    setPriceFormat(
                      selectedMaterial.replace(/[^a-zA-Z]/g, ""),
                      selectedMesh
                    );
                    setIsSelectedMaterial(!isSelectedMaterial);
                  }}
                />
              </div>
            );
          })}

        {isclickedMaterialCategory === "" && (
          <div className="bottombarCategory">

            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "rgb(44, 77, 84)", fontSize: "20px" }}>ATLAS</div>
              <img
                src={
                  "/texture/FabricLeather/FabricLeatherBuffaloRustic001_AO_1K.jpg"
                }
                className={
                  selectedMaterial === "Atlas"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={150}
                height={100}
                onClick={() => {
                  setIsclickedMaterialCategory("Atlas");
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "rgb(44, 77, 84)", fontSize: "20px" }} >EAGGER</div>
              <img
                src={"/Wood/Wood005_2K_Color.jpg"}
                className={
                  selectedMaterial === "Eagger"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={150}
                height={100}
                onClick={() => {
                  setIsclickedMaterialCategory("Eagger");
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "rgb(44, 77, 84)", fontSize: "20px" }}>CLEAF</div>
              <img
                src={
                  "/texture/FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg"
                }
                className={
                  selectedMaterial === "Cleaf"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={150}
                height={100}
                onClick={() => {
                  setIsclickedMaterialCategory("Cleaf");
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
              <div style={{ color: "rgb(44, 77, 84)", fontSize: "20px" }}>OTHER</div>
              <img
                src={"/texture/Glass/glass.jpg"}
                className={
                  selectedMaterial === "Glass"
                    ? "buttonColor buttonColorSelected"
                    : "buttonColor"
                }
                width={150}
                height={100}
                onClick={() => {
                  setIsclickedMaterialCategory("Glass");
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };
  return (
    <>
      <div className="bottombarContainer">
        <div className="bottombarHeader">
          <div>
            <h2 style={{ color: "black", borderBottom: "1px solid black" }}>EACH COLOR MATTERS</h2>
          </div>
          {isclickedMaterialCategory !== "" && (
            <div onClick={() => setIsclickedMaterialCategory("")} className="bottombarBackBtn">
              <img
                src={"/image/icon/bottomBarIcon.png"}
                width={30}
                style={{ cursor: "pointer" }}
              />
            </div>
          )}
        </div>
        <RenderButtons />
      </div>

    </>
  );
};

export default BottomBar;
