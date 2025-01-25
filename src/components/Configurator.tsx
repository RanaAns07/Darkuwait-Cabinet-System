import { Form } from "react-bootstrap";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
  MdNavigateBefore,
  MdNavigateNext
} from "react-icons/md";
import { URLs } from "../const/urls";
import { useBottomBarStore } from "../store/bottomBarSlice";
import { useConfiguratorStore } from "../store/configuratorSlice";
import { useTopBarStore } from "../store/topBarSlice";
import { useIndexStore } from "../store/indexSlice";
import { useModelStore } from "../store/modelSlice";
import { useEffect, useState } from "react";
import { getBaseModelPrice, getPrice, delPrice } from "../api/priceApi";
import "./Configurator.css";
import { getPaymentDetail } from "../api/measurementApi";
import { COUNTBYCATEGORY } from "../config/cabinetConfig";
import { letters } from "../config/letters";
import { ToastContainer, toast } from 'react-toastify';
export function Configurator() {
  const setIsClickedApplyAll = useConfiguratorStore((select: any) => select.setIsClickedApplyAll);
  const width = useConfiguratorStore((select: any) => select.width);
  const setWidth = useConfiguratorStore((select: any) => select.setWidth);
  const height = useConfiguratorStore((select: any) => select.height);
  const setHeight = useConfiguratorStore((select: any) => select.setHeight);
  const depth = useConfiguratorStore((select: any) => select.depth);
  const setDepth = useConfiguratorStore((select: any) => select.setDepth);
  const roomSize: any = useConfiguratorStore((select: any) => select.roomSize);
  const setRoomSize = useConfiguratorStore((select: any) => select.setRoomSize);
  const setPrice = useConfiguratorStore((select: any) => select.setPrice);
  const price = useConfiguratorStore((select: any) => select.price);
  const droppedModel = useModelStore((select: any) => select.droppedModel);
  const seletedModel = useModelStore((select: any) => select.seletedModel);
  const isClickRoom = useConfiguratorStore((select: any) => select.isClickRoom);
  const setIsClickRoom = useConfiguratorStore((select: any) => select.setIsClickRoom);
  const priceData: any = useConfiguratorStore((select: any) => select.priceData);
  const isDeleted: any = useTopBarStore((select: any) => select.isDeleted);
  const isCreated: any = useIndexStore((select: any) => select.isCreated);
  const setIsCreated: any = useIndexStore((select: any) => select.setIsCreated);
  const selectedLan: string = useIndexStore((select: any) => select.selectedLan);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);
  const selectedMesh: any = useBottomBarStore((select: any) => select.selectedMesh);
  const setIsDeleted = useTopBarStore((select: any) => select.setIsDeleted);
  const setIsSelectedMaterial = useBottomBarStore((select: any) => select.setIsSelectedMaterial);
  const setMaterialKind = useBottomBarStore((select: any) => select.setMaterialKind);
  const materialKind = useBottomBarStore((select: any) => select.materialKind);
  const setIsDoubleClickedModel = useModelStore((select: any) => select.setIsDoubleClickedModel);
  const isDoubleClickedModel = useModelStore((select: any) => select.isDoubleClickedModel);
  const setSelectedMaterial = useBottomBarStore((select: any) => select.setSelectedMaterial);
  const isclickedMaterialCategory = useBottomBarStore((select: any) => select.isclickedMaterialCategory);
  const isSelectedMaterial = useBottomBarStore((select: any) => select.isSelectedMaterial);
  const setClickedComponent = useModelStore((select: any) => select.setClickedComponent);
  const setSelectedMesh = useBottomBarStore((select: any) => select.setSelectedMesh);
  const setIsclickedMaterialCategory = useBottomBarStore((select: any) => select.setIsclickedMaterialCategory);
  const setIsLoading = useIndexStore((select: any) => select.setIsLoading);
  const setPlacedModels = useIndexStore((select: any) => select.setPlacedModels);
  const placedModels = useIndexStore((select: any) => select.placedModels);
  const MATERIAL_ITEMS = useIndexStore((select: any) => select.MATERIAL_ITEMS);
  const [computedPrice, setComputedPrice] = useState<any>({});
  const [isActive, setIsActive] = useState(false);
  const [isActive1, setIsActive1] = useState(false);
  const [flagTexture, setFlagTexture] = useState(false);
  let images: any;
  selectedMesh === "Door" ? images = [URLs.BASECATEGORY, URLs.LUXCATEGORY, URLs.PLUSCATEGORY, URLs.OTHERCATEGORY] : images = [URLs.BASECATEGORY, URLs.LUXCATEGORY, URLs.PLUSCATEGORY]// Your image URLs
  const [currentIndex, setCurrentIndex] = useState(1);

  const fetchPriceUpdate = async () => {
    setIsLoading(true);
    const predictedPrice = await getPrice(price);
    let predictModelPrice: any = 0;
    if (droppedModel.length === 0) predictModelPrice = 0;
    predictedPrice.component && setComputedPrice((prev: any) => ({ ...prev, Total: prev?.Total + predictedPrice?.subPrice, [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice }));
    setIsLoading(false);
  };
  const [ClickTexture, setClickTexture] = useState(false);

  const fetchPriceCreate = async () => {
    setIsLoading(true);
    var baseModelPrice: any = await getBaseModelPrice(priceData);
    setComputedPrice((prev: any) => ({
      ...prev,
      Total: (prev?.Total || 0) + baseModelPrice?.price || 0,
      Frame: (prev?.Frame || 0) + baseModelPrice?.frame?.Price || 0,
      Drawer: (prev?.Drawer || 0) + baseModelPrice?.drawer?.Price || 0,
      Shelf: (prev?.Shelf || 0) + baseModelPrice?.shelf?.Price || 0,
      Door: (prev?.Door || 0) + baseModelPrice?.door?.Price || 0,
    }));
    setIsLoading(false);
  };

  const fetchPriceDelete = async () => {
    setIsLoading(true);
    let predictedPrice: any = 0;
    if (seletedModel) {
      if (droppedModel.length === 0) {
        setComputedPrice({
          Total: 0,
          Frame: 0,
          Drawer: 0,
          Shelf: 0,
          Door: 0,
        });
        setIsDeleted(false);
        setIsLoading(false);
        return;
      } else {
        predictedPrice = await delPrice(seletedModel.uuid);
      }
      setComputedPrice((prev: any) => ({
        ...prev,
        Total: prev.Total - predictedPrice.model.price,
        Frame: prev.Frame - predictedPrice.model.frame.Price,
        Drawer: prev.Drawer - predictedPrice.model.drawer.Price,
        Shelf: prev.Shelf - predictedPrice.model.shelf.Price,
        Door: prev.Door - predictedPrice.model.door.Price,
      }));
      setIsDeleted(false);
      setIsLoading(false);
    }
  };

  const fetchPaymentDetail = async (paymentPayload: any) => {
    setIsLoading(true);
    const getPayDetail = await getPaymentDetail(paymentPayload);
    setIsLoading(false);
    return getPayDetail;
  };

  function objectToFormData(obj: any) {
    const formData = new FormData();
    for (const key in obj) {
      if (Array.isArray(obj[key])) { // Handle arrays separately
        obj[key].forEach((item: any, index: any) => {
          for (const subKey in item) {
            formData.append(`${key}[${index}][${subKey}]`, item[subKey]);
          }
        });
      } else {
        formData.append(key, obj[key]);
      }
    }
    return formData;
  }

  const handlePayBtn = async () => {
    // const userid = new URLSearchParams(new URL("https://cabinet/?userid=67675971e996851410b166c7").search).get('userid');
    const userid = new URLSearchParams(new URL(location.href).search).get('userid');
    const missedObject = placedModels.map((item: any) => ({ id: item.id, missedComponents: ['Frame', 'Shelf', 'Door', 'Drawer'].filter(comp => item.components[comp] === 0) }));

    const isAllMaterialSelect = placedModels.every(
      (item: any) => Object.values(item?.components).every((value: any) => value > 0)
    );
    if (!isAllMaterialSelect) {
      // toast(letters[selectedLan].Notification);
      const message = `You need to set materials for the following components:\n${missedObject.map((item: any) =>
        item.missedComponents.join(' and ') + ` in ${item.id} model`
      ).join('\n')}`;
      toast(message);
      return;
    }
    const lineItems = droppedModel.map((item: any) => ({
      id: item.uuid,
      description: item.id
    }));
    const paymentPayload = {
      name: 'Measurement',
      measurment: `${width * 60}*${height}*${depth}`,
      measurementDate: `${new Date().toLocaleDateString("en-CA")}`,
      comments: `This is a design data`,
      type: `Design`,
      lineItems: JSON.stringify(lineItems),
      customerId: userid,
    }
    const formData = objectToFormData(paymentPayload);
    const responsePayData: any = await fetchPaymentDetail(formData);
    window.location.href = `https://dar-kuwait.com/terms?designId=${responsePayData?._id}`
  }

  const handleComponent = (component: string) => {
    let temp: string = component;
    const count = Number(CABINET_ITEMS.find((ele: any) => ele.id == seletedModel?.id)?.childObjInfo?.[temp]);
    if (!count) return;
    setClickedComponent(temp);
    setSelectedMesh(temp);
    setPrice({ name: seletedModel.id, uuid: seletedModel.uuid, component: temp, count: count });

  };

  const handleNavigation = (direction: number) => {
    console.log("placedModels when click arrow", placedModels);
    setCurrentIndex((prevIndex) => {
      // setIsclickedMaterialCategory("Egger");
      // setPrice({ ...price, material: "Egger" });
      // setIsClickMaterialFlag(true);

      const newIndex = (prevIndex + direction + images.length) % images.length;
      if (newIndex === 0) {
        setIsclickedMaterialCategory(`Base`);
        // setMaterialKind("Lenin");
        setSelectedMaterial(MATERIAL_ITEMS[1].textures[0].textureSrc)
      }
      if (newIndex === 1) {
        setIsclickedMaterialCategory(`Lux`);
        // setMaterialKind("Concret");
        setSelectedMaterial(MATERIAL_ITEMS[2].textures[0].textureSrc)
      }
      if (newIndex === 2) {
        setIsclickedMaterialCategory(`Plus`);
        // setMaterialKind("Metal");
        setSelectedMaterial(MATERIAL_ITEMS[0].textures[0].textureSrc)
      }
      if (newIndex === 3) {
        setIsclickedMaterialCategory(`Other`);
        // setMaterialKind("Glass");
        setSelectedMaterial(MATERIAL_ITEMS?.[3]?.textures?.[0]?.textureSrc)
      }
      return newIndex;
    });
  };

  const applyToAllBtnClick = async () => {
    // console.log("selectedMaterial in applyto all button: ", selectedMaterial);

    setIsClickedApplyAll(true);
    setPlacedModels(placedModels
      .filter((item: any) => item.components.hasOwnProperty(selectedMesh))
      .map((item: any) => ({
        ...item,
        components: {
          ...item.components,
          [selectedMesh]: 1
        }
      })))

    for (let i = 0; i < droppedModel.length; i++) {
      const count = Number(CABINET_ITEMS.find((ele: any) => ele.id == droppedModel[i].id)?.childObjInfo[selectedMesh]) || 0;
      const payload = { name: droppedModel[i].id, uuid: droppedModel[i].uuid, component: selectedMesh, count: count, material: isclickedMaterialCategory === "Lux" ? "Cleaf" : isclickedMaterialCategory === "Plus" ? "Egger" : "Atlas" };
      const predictedPrice = await getPrice(payload);
      predictedPrice.component && setComputedPrice((prev: any) => ({ ...prev, Total: prev?.Total + predictedPrice?.subPrice, [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice }));
    }
  }

  useEffect(() => {
    console.log("isSelectedMaterial", isSelectedMaterial);

    if (!isSelectedMaterial || !price.component) { setIsSelectedMaterial(false); return; }
    setIsSelectedMaterial(false);
    fetchPriceUpdate();
  }, [isSelectedMaterial]);
  useEffect(() => {
    if (!isCreated) { setIsCreated(false); return; }
    fetchPriceCreate();
    setIsCreated(false);
  }, [isCreated]);
  useEffect(() => {
    console.log("IsDeleted?", isDeleted);
    if (!isDeleted) return
    fetchPriceDelete();
  }, [isDeleted]);

  return (
    <>
      <ToastContainer />
      <div className="overlay2">
        <Form>
          <div className={`d-flex align-items-center pl-6 ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
            <img
              className="m-0 p-0 logoImg"
              src="./image/logo/logo.png"
            />&nbsp;&nbsp;
            <label
              htmlFor="formPlaintextWidth"
              className="m-6 titleStyle"
              style={{ fontWeight: "500" }}
            >
              {selectedLan === "English" ? `${letters[selectedLan].Total_Price}:` : `:${letters[selectedLan].Total_Price}`}
            </label>
            <div className={`valueStyle ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
              <span>{computedPrice?.Total || 0}</span> <span>{letters[selectedLan].KD}</span>
            </div>
          </div>
          <hr className="priceMatterHrTag" />
          <div className={`payBtn ${selectedLan === "English" ? "" : "arabicStyle"}`} onClick={() => { handlePayBtn() }}>
            <span className="flex">{letters[selectedLan].Finalize_Design_Payment} </span>
            <img src="/image/icon/payment1.png" className="paymentImgBtn" />
          </div>
        </Form>
      </div>
      <div className="left-sidebar-container-body">
        <div className="priceDetail">
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
            <h4 className="headerFont" id="priceSection">
              {letters[selectedLan].EACH_PRICE_MATTERS}
            </h4>
            {isActive ? (<MdKeyboardDoubleArrowLeft
              className="left-sidebar-toggle-icon"
              onClick={() => setIsActive(!isActive)}
            />) : (<MdKeyboardDoubleArrowRight
              className="left-sidebar-toggle-icon"
              onClick={() => setIsActive(!isActive)}
            />)}
          </div>
          {isActive && (
            <>
              <hr className="priceMatterHrTag" />
              <Form className="containFont">
                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="m-6 titleStyle"
                  >
                    {selectedLan === "English" ? `${letters[selectedLan].Frame_Price}:` : `:${letters[selectedLan].Frame_Price}`}
                  </label>
                  <div className={`valueStyle ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                    <span>{computedPrice?.Frame || 0}</span> <span>{letters[selectedLan].KD}</span>
                  </div>
                </div>
                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="m-6 titleStyle"
                  >
                    {selectedLan === "English" ? `${letters[selectedLan].Drawer_Price}:` : `:${letters[selectedLan].Drawer_Price}`}
                  </label>
                  <div className={`valueStyle ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                    <span>{computedPrice?.Drawer || 0}</span> <span>{letters[selectedLan].KD}</span>
                  </div>
                </div>

                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="m-6 titleStyle"
                  >
                    {selectedLan === "English" ? `${letters[selectedLan].Interior_Price}:` : `:${letters[selectedLan].Interior_Price}`}
                  </label>
                  <div className={`valueStyle ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                    <span>{computedPrice?.Shelf || 0}</span> <span>{letters[selectedLan].KD}</span>
                  </div>
                </div>
                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="m-6 titleStyle"
                  >
                    {selectedLan === "English" ? `${letters[selectedLan].Door_Price}:` : `:${letters[selectedLan].Door_Price}`}
                  </label>
                  <div className={`valueStyle ${selectedLan !== "English" ? "arabicStyle" : ""}`}>
                    <span>{computedPrice?.Door || 0}</span> <span>{letters[selectedLan].KD}</span>
                  </div>
                </div>
              </Form>
            </>
          )}
        </div>
        <div className="overlay1">
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
            <h4 className="headerFont" id="sizeSection">
              {letters[selectedLan].EACH_SIZE_MATTERS}
            </h4>
            {isActive1 ? (<MdKeyboardDoubleArrowLeft
              className="left-sidebar-toggle-icon"
              onClick={() => setIsActive1(!isActive1)}
            />) : (<MdKeyboardDoubleArrowRight
              className="left-sidebar-toggle-icon"
              onClick={() => setIsActive1(!isActive1)}
            />)}
          </div>
          {(isActive1 && droppedModel.length !== 0) && (
            <>
              <hr className="priceMatterHrTag" />
              <Form className="containFont">
                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="me-2"
                  >
                    {letters[selectedLan].Width}
                  </label>
                  <div className="modelSizeDimention" >
                    <input
                      id="formPlaintextWidth"
                      type="range"
                      step={5}
                      min={80}
                      max={120}
                      className="range-slider"
                      value={width * 100}
                      onChange={(e: any) => {
                        setWidth(Number(e.target.value / 100));
                      }}
                    />
                  </div>
                  <span className="valueSection">
                    {Math.floor(width * 100 + 0.5)}
                  </span>
                </div>
                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="me-2"
                    style={{ flex: "0 0 25%" }}
                  >
                    {letters[selectedLan].Height}
                  </label>
                  <div className="modelSizeDimention" >
                    <input
                      id="formPlaintextWidth"
                      type="range"
                      step={5}
                      min={220}
                      max={260}
                      className="range-slider"
                      value={height}
                      onChange={(e) => {
                        setHeight(Number(e.target.value));
                      }}
                    />
                  </div>
                  <span className="valueSection">
                    {height}
                  </span>
                </div>

                <div className={`d-flex align-items-center p-2 justify-content-between ${selectedLan !== "English" ? "flex-row-reverse" : ""}`}>
                  <label
                    htmlFor="formPlaintextWidth"
                    className="me-2"
                    style={{ flex: "0 0 25%" }}
                  >
                    {letters[selectedLan].Depth}
                  </label>
                  <div className="modelSizeDimention" >
                    <input
                      id="formPlaintextWidth"
                      type="range"
                      step={5}
                      min={50}
                      max={70}
                      className="range-slider"
                      value={depth}
                      onChange={(e) => {
                        setDepth(Number(e.target.value));
                      }}
                    />
                  </div>
                  <span className="valueSection">
                    {depth}
                  </span>
                </div>
              </Form>
            </>)}
        </div>

        <div className="overlay1" id="colorSection">
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
            <h4 className="headerFont" style={{ letterSpacing: "-1px " }} >
              {letters[selectedLan].EACH_COLOR_MATTERS}
            </h4>
            {isDoubleClickedModel ?
              (<MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => {
                  setIsDoubleClickedModel(false);
                }}
              />) : (
                <MdKeyboardDoubleArrowRight
                  className="left-sidebar-toggle-icon"
                  onClick={() => {
                    setSelectedMesh("")
                    setIsDoubleClickedModel(true);
                    setIsclickedMaterialCategory("Lux");
                    setCurrentIndex(1);
                    setMaterialKind(`Metal`);
                    setSelectedMaterial(MATERIAL_ITEMS[0].textures[0].textureSrc);
                    // setPrice({ ...price, material: `Egger` });
                  }}
                />
              )}
          </div>
          {(isDoubleClickedModel && droppedModel.length !== 0) && (
            <>
              <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <span className="bottomBarComponentTitleContainer">
                  <span
                    className={`bottomBarComponentTitle ${selectedMesh === "Frame" ? "tapActive" : ""}`}
                    onClick={() => handleComponent("Frame")}
                  >
                    {letters[selectedLan].Frame}
                  </span>
                  <div className="seperateLine"></div>
                  <span
                    className={`bottomBarComponentTitle ${selectedMesh === "Shelf" ? "tapActive" : ""}`}
                    onClick={() => handleComponent("Shelf")}
                  >
                    {letters[selectedLan].Shelf}
                  </span>
                  <div className="seperateLine"></div>
                  <span
                    className={`bottomBarComponentTitle ${selectedMesh === "Drawer" ? "tapActive" : ""}`}
                    onClick={() => handleComponent("Drawer")}
                  >
                    {letters[selectedLan].Drawer}
                  </span>
                  <div className="seperateLine"></div>
                  <span
                    className={`bottomBarComponentTitle ${selectedMesh === "Door" ? "tapActive" : ""}`}
                    onClick={() => handleComponent("Door")}
                  >
                    {letters[selectedLan].Door}
                  </span>
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                < MdNavigateBefore size={30} style={{ cursor: "pointer" }} onClick={() => handleNavigation(-1)} />
                {/* <img
                          src={URLs.EGGERCATEGORY}
                          className="materialImgBtn"
                          onClick={() => {
                            setIsclickedMaterialCategory("Egger");
                            setPrice({ ...price, material: "Egger" });
                            setIsClickMaterialFlag(true);
                          }}
                        /> */}
                <img
                  src={images[currentIndex]}
                  className="materialImgBtn"
                  alt={`Material ${currentIndex + 1}`}
                />
                <MdNavigateNext size={30} style={{ cursor: "pointer" }} onClick={() => handleNavigation(1)} />
              </div>
              {/* <img
                        src={URLs.ATLASCATEGORY}
                        className="materialImgBtn"
                        onClick={() => {
                          setIsclickedMaterialCategory("Atlas");
                          setPrice({ ...price, material: "Atlas" });
                          setIsClickMaterialFlag(true);
                        }}
                      />
                      <img
                        src={URLs.KINDLEMATERIAL}
                        className="materialImgBtn"
                        onClick={() => {
                          setIsclickedMaterialCategory("Kindle");
                          setPrice({ ...price, material: "Kindle" });
                          setIsClickMaterialFlag(true);
                        }}
                      /> */}

              {
                isclickedMaterialCategory === "Base" ? (
                  <>
                    {/* <span className="bottomBarComponentTitleContainer">
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Metal" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Metal"); setSelectedMaterial("Metal (1)"); }}
                      >
                        {letters[selectedLan].Metal}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Plain" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                      >
                        {letters[selectedLan].Plain}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Wooden" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                      >
                        {letters[selectedLan].Wooden}
                      </span>
                    </span> */}
                    <div >
                      {[...Array(MATERIAL_ITEMS.filter((item: any) => item.name === "DAR BASE")[0].textures.length)].map((item, index) => {
                        const src = MATERIAL_ITEMS.filter((item: any) => item.name === "DAR BASE")[0].textures[index].textureSrc
                        return (
                          <img
                            key={index}
                            src={src}
                            className={"buttonColor"}
                            onClick={() => {
                              setSelectedMaterial(src);
                              placedModels.map((item: any, index: number) => {
                                if (item.uuid === price.uuid)
                                  item.components[`${price.component}`] = 1;
                              })
                              setPlacedModels(placedModels);
                              setPrice({ ...price, material: isclickedMaterialCategory === "Lux" ? "Cleaf" : isclickedMaterialCategory === "Plus" ? "Egger" : "Atlas" })
                              setIsSelectedMaterial(true);
                              setFlagTexture(true);
                            }}
                          />
                        );
                      })}
                    </div>
                  </>
                ) : isclickedMaterialCategory === "Lux" ? (
                  <>
                    {/* <span className="bottomBarComponentTitleContainer">
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Lenin" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Lenin"); setSelectedMaterial("Lenin (1)"); }}
                      >
                        {letters[selectedLan].Lenin}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Plain" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                      >
                        {letters[selectedLan].Plain}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Wooden" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                      >
                        {letters[selectedLan].Wooden}
                      </span>
                    </span> */}
                    <div >
                      {[...Array(MATERIAL_ITEMS.filter((item: any) => item.name === "DAR LUX")[0].textures.length)].map((item, index) => {
                        const src = MATERIAL_ITEMS.filter((item: any) => item.name === "DAR LUX")[0].textures[index].textureSrc

                        return (
                          <img
                            src={src}
                            className={"buttonColor"}
                            onClick={() => {
                              setSelectedMaterial(src);
                              placedModels.map((item: any, index: number) => {
                                if (item.uuid === price.uuid)
                                  item.components[`${price.component}`] = 1;
                              })
                              setPlacedModels(placedModels);
                              setPrice({ ...price, material: isclickedMaterialCategory === "Lux" ? "Cleaf" : isclickedMaterialCategory === "Plus" ? "Egger" : "Atlas" })

                              setIsSelectedMaterial(true);
                              setFlagTexture(true);
                            }}
                          />
                        );
                      })}
                    </div>
                  </>
                ) : isclickedMaterialCategory === "Plus" ? (
                  <>
                    {/* <span className="bottomBarComponentTitleContainer">
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Concret" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Concret"); setSelectedMaterial("Concret (1)"); }}
                      >
                        {letters[selectedLan].Concret}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Plain" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                      >
                        {letters[selectedLan].Plain}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Wooden" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                      >
                        {letters[selectedLan].Wooden}
                      </span>
                    </span> */}
                    <div >
                      {[...Array(MATERIAL_ITEMS.filter((item: any) => item.name === "DAR PLUS")[0].textures.length)].map((item, index) => {
                        const src = MATERIAL_ITEMS.filter((item: any) => item.name === "DAR PLUS")[0].textures[index].textureSrc;
                        return (
                          <img
                            src={src}
                            className={"buttonColor"}
                            onClick={() => {
                              setSelectedMaterial(src);
                              placedModels.map((item: any, index: number) => {
                                if (item.uuid === price.uuid)
                                  item.components[`${price.component}`] = 1;
                              })
                              setPlacedModels(placedModels);
                              setPrice({ ...price, material: isclickedMaterialCategory === "Lux" ? "Cleaf" : isclickedMaterialCategory === "Plus" ? "Egger" : "Atlas" })
                              setIsSelectedMaterial(true);
                              setFlagTexture(true);
                            }}
                          />
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <span className="bottomBarComponentTitleContainer">
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Glass" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Glass"); setSelectedMaterial("Glass (1)"); }}
                      >
                        {letters[selectedLan].Glass}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Plain" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Plain"); setSelectedMaterial("Plain (1)"); }}
                      >
                        {letters[selectedLan].Plain}
                      </span>
                      <div className="seperateLine"></div>
                      <span
                        className={`bottomBarComponentTitle ${materialKind === "Wooden" ? "tapActive" : ""}`}
                      // onClick={() => { setMaterialKind("Wooden"); setSelectedMaterial("Wooden (1)"); }}
                      >
                        {letters[selectedLan].Wooden}
                      </span>
                    </span>
                    {/* <div >
                      {[...Array(COUNTBYCATEGORY?.OTHER as any)].map((item, index) => {
                        console.log("MATERIAL_ITEMS", MATERIAL_ITEMS);

                        const src = MATERIAL_ITEMS.filter((item: any) => item.name === "DAR OTHER")?.textures[index].textureSrc;
                        return (
                          <img
                            src={src}
                            className={"buttonColor"}
                            onClick={() => {
                              setPrice({ ...price, material: isclickedMaterialCategory })
                              setSelectedMaterial(src);
                              setIsSelectedMaterial(true);
                              setFlagTexture(true);
                            }}
                          />
                        );
                      })}
                    </div> */}
                  </>
                )
              }

              {
                (flagTexture && selectedMesh !== "null") && (
                  <button onClick={applyToAllBtnClick} className="bottomBarComponentTitleContainer">{letters[selectedLan].Apply_to_all} {selectedMesh}</button>
                )
              }
            </>)}
        </div>
      </div>

      {isClickRoom && (
        <div className="room-dimention-overlay">
          <div
            style={{
              display: "flex",
              justifyContent: "space-beetween",
              alignItems: "center",
            }}
          >
            <h4 className="roomDemensionTitle" >
              {letters[selectedLan].ROOM_MEASUREMENT}
            </h4>
            <MdOutlineClose
              onClick={() => setIsClickRoom(false)}
              style={{
                cursor: "pointer",
              }}
              size={20}
            />
          </div>
          <hr className="priceMatterHrTag" />
          <Form className="roomDimensionFont"
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Width}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.width}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, width: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.width}
              </span>
            </div>
            &nbsp;
            <div className="seperateLine"></div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Height}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={270}
                  max={300}
                  className="range-slider"
                  value={roomSize.height}
                  onChange={(e: any) => {
                    setRoomSize({ ...roomSize, height: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.height}
              </span>
            </div>&nbsp;
            <div className="seperateLine"></div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-2"
                style={{ flex: "0 0 25%" }}
              >
                {letters[selectedLan].Length}
              </label>
              <div style={{ flex: "0 0 40%" }}>
                <input
                  id="formPlaintextWidth"
                  type="range"
                  step={5}
                  min={500}
                  max={700}
                  className="range-slider"
                  value={roomSize.length}
                  onChange={(e) => {
                    setRoomSize({ ...roomSize, length: e.target.value });
                  }}
                />
              </div>
              <span
                style={{
                  borderRadius: "10px",
                  flex: "0 0 20%",
                  backgroundColor: "white",
                  marginLeft: "10px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {roomSize.length}
              </span>
            </div>
          </Form>
        </div>
      )
      }

    </>
  );
}
