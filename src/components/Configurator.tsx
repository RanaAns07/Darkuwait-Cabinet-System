import { Col, Form, Row } from "react-bootstrap";
import {
  MdClose,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
  MdOutlineClose,
} from "react-icons/md";
import { CiRuler } from "react-icons/ci";
import { FrameMaterial, useProductStore } from "../store";
import { useEffect, useState } from "react";
import { getBaseModelPrice, getPrice, delPrice } from "../api/priceApi";

import "./Configurator.css";
// const availableColors = [
//   "#151515",
//   "#f0f0f0",
//   "#f01515",
//   "#15f015",
//   "#1515f0",
//   "#964B00",
// ];
export function Configurator({ isActive = false, onToggle = () => { } }) {
  const width = useProductStore((select) => select.width);
  const setWidth = useProductStore((select) => select.setWidth);
  const height = useProductStore((select) => select.height);
  const setHeight = useProductStore((select) => select.setHeight);
  const depth = useProductStore((select) => select.depth);
  const setDepth = useProductStore((select) => select.setDepth);

  const roomSize: any = useProductStore((select) => select.roomSize);
  const setRoomSize = useProductStore((select) => select.setRoomSize);
  const price = useProductStore((select) => select.price);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const isClickRoom = useProductStore((select) => select.isClickRoom);
  const setIsClickRoom = useProductStore((select) => select.setIsClickRoom);
  const clickedModel = useProductStore((select) => select.clickedModel);
  const priceData: any = useProductStore((select) => select.priceData);
  const newUuid: any = useProductStore((select) => select.newUuid);
  const isDeleted: any = useProductStore((select) => select.isDeleted);
  const isCreated: any = useProductStore((select) => select.isCreated);
  const selectedMesh: any = useProductStore((select) => select.selectedMesh);
  const setIsDeleted = useProductStore((select) => select.setIsDeleted);
  const setIsSelectedMaterial = useProductStore((select) => select.setIsSelectedMaterial);
  const isSelectedMaterial = useProductStore(
    (select) => select.isSelectedMaterial
  );
  const [computedPrice, setComputedPrice] = useState<any>({});

  useEffect(() => {
    console.log("computedPrice", computedPrice)
  }, [computedPrice])
  const [tempBaseModelPrice, setTempBaseModelPrice] = useState<any>({});

  const fetchPriceUpdate = async () => {
    console.log("get update info:", price);

    const predictedPrice = await getPrice(price);
    let predictModelPrice: any = 0;
    if (droppedModel.length === 0) predictModelPrice = 0;
    console.log("prdeict", computedPrice)
    predictedPrice.component && setComputedPrice((prev: any) => ({ ...prev, Total: prev?.Total + predictedPrice?.subPrice, [predictedPrice?.component]: prev[predictedPrice?.component] + predictedPrice?.subPrice }));
  };

  const fetchPriceCreate = async () => {
    console.log("get create info:", priceData);

    var baseModelPrice: any = await getBaseModelPrice(priceData)
    setTempBaseModelPrice(baseModelPrice);
    setComputedPrice((prev: any) => ({
      ...prev, Total: (prev?.Total || 0) + baseModelPrice?.total || 0,
      Door: prev.Door + baseModelPrice?.door?.Price || 0,
      Frame: prev.Frame + baseModelPrice?.frame?.Price || 0,
      Shelf: prev.Shelf + baseModelPrice?.shelf?.Price || 0,
      Drawer: prev.Drawer + baseModelPrice?.drawer?.Price || 0,
    }));
  };

  const fetchPriceDelete = async () => {
    console.log("selectedMesh uuid:", selectedMesh.uuid);
    let predictedPrice: any = 0;
    console.log("deleteBtnclick for price", droppedModel.length);

    if (selectedMesh) {
      if (droppedModel.length === 0) {
        setComputedPrice({
          Total: 0,
          Frame: 0,
          Drawer: 0,
          Shelf: 0,
          Door: 0,
        });
        console.log("dropped model exist");
        return;
      } else {
        predictedPrice = await delPrice(selectedMesh.uuid);
        console.log("dropped model is not exist", predictedPrice);
      }

      setComputedPrice((prev: any) => ({
        ...prev,
        Total: prev.Total - predictedPrice.model.total,
        Frame: prev.Frame - predictedPrice.model.frame.Price,
        Drawer: prev.Drawer - predictedPrice.model.drawer.Price,
        Shelf: prev.Shelf - predictedPrice.model.shelf.Price,
        Door: prev.Door - predictedPrice.model.door.Price,
      }));
      setIsDeleted(false);
    }
  };

  useEffect(() => {
    if (!isSelectedMaterial) return
    fetchPriceUpdate();
    setIsSelectedMaterial(false)
  }, [isSelectedMaterial]);
  useEffect(() => {
    if (isCreated.length === 0) return
    fetchPriceCreate();
  }, [isCreated]);
  useEffect(() => {
    if (!isDeleted) return
    fetchPriceDelete();
  }, [isDeleted]);
  return (
    <>
      <div className="left-sidebar-container">
        {isActive ? (
          <>
            <div className="overlay1">
              <img
                className="m-0 p-0"
                src="./image/logo/logo.png"
                height={"25px"}
              />
              <div className="configTitle">EACH SIZE MATTERS</div>
              <MdKeyboardDoubleArrowLeft
                className="left-sidebar-toggle-icon"
                onClick={() => onToggle()}
                size={30}
              />
            </div>
            <div className="left-sidebar-container-body">
              <div className="overlay1">
                <Form
                  style={{
                    fontSize: "15px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className="d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Width
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {Math.floor(width * 100 + 0.5)}
                    </span>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Height
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {height}
                    </span>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="me-3"
                      style={{ flex: "0 0 25%" }}
                    >
                      Depth
                    </label>
                    <div style={{ flex: "0 0 40%" }}>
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
                      {depth}
                    </span>
                  </div>
                </Form>
              </div>
              <div className="overlay2">
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <h4 style={{ fontSize: "18px", fontWeight: "bold" }}>
                    EACH PRICE MATTERS
                  </h4>
                </div>
                <hr style={{ border: "2px solid #2c4d54" }} />
                <Form
                  style={{
                    fontSize: "14px",
                    color: "black",
                    fontWeight: "bold",
                  }}
                >
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Frame Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Frame || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Drawer Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Drawer || 0}KD
                    </div>
                  </div>

                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                    >
                      Shelf Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Shelf || 0}KD
                    </div>
                  </div>
                  <div className=" d-flex align-items-center p-2">
                    <label
                      htmlFor="formPlaintextWidth"
                      className="m-6"
                      style={{ flex: "0 0 70%", fontSize: "18px" }}
                      placeholder=""
                    >
                      Door Price:
                    </label>
                    <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                      {computedPrice?.Door || 0}KD
                    </div>
                  </div>

                </Form>
              </div>
            </div>
          </>
        ) : (
          <div className={"toggle-container"}>
            <MdKeyboardDoubleArrowRight
              className={"left-sidebar-toggle-icon"}
              size={30}
              onClick={() => onToggle()}
            />
          </div>
        )}

        <div className="overlay2">
          <Form
            style={{
              fontSize: "14px",
              color: "black",
              fontWeight: "bold",
            }}
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="m-6"
                style={{ flex: "0 0 70%", fontSize: "18px" }}
              >
                Total Price:
              </label>
              <div style={{ flex: "0 0 20%", fontSize: "20px" }}>
                {computedPrice?.Total || 0}KD
              </div>
            </div>
          </Form>
        </div>


        <div className={"toggle-container room-toggle"}>
          <CiRuler
            className={"left-sidebar-toggle-icon"}
            size={30}
            onClick={() => setIsClickRoom(!isClickRoom)}
          />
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
            <h4
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                width: "100%",
                textAlign: "center",
              }}
            >
              ROOM DIMENTION
            </h4>
            <MdOutlineClose
              onClick={() => setIsClickRoom(false)}
              style={{
                cursor: "pointer",
              }}
              size={20}
            />
          </div>
          <hr style={{ border: "2px solid #2c4d54" }} />
          <Form
            style={{
              fontSize: "18px",
              color: "black",
              fontWeight: "bold",
            }}
          >
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Width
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
                    // setGaps([
                    //   {
                    //     xmin: (-1 * e.target.value * 7.6) / 600 / 2,
                    //     xmax: (e.target.value * 7.6) / 600 / 2,
                    //   },
                    // ]);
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
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Height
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
            </div>
            <div className=" d-flex align-items-center p-2">
              <label
                htmlFor="formPlaintextWidth"
                className="me-3"
                style={{ flex: "0 0 25%" }}
              >
                Length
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
      )}
    </>
  );
}
