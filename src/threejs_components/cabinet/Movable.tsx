import { Html, PivotControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { RigidBody, useFixedJoint } from "@react-three/rapier"
import { v4 as uuidv4 } from "uuid"
import * as THREE from "three"
import { useModelStore } from "../../store/modelSlice";
import { Select } from "@react-three/postprocessing";
import { useIndexStore } from "../../store/indexSlice";
export function Movable({ selectedID, setSelectedID, modelIndex, setSelectedModelID, children, ...props }: any) {
  const setIsOrbitState = useIndexStore((select: any) => select.setIsOrbitState);
  const clickedComponent = useModelStore((select: any) => select.clickedComponent);
  const setSeletedModel = useModelStore((select: any) => select.setSeletedModel);
  const id = useMemo(() => uuidv4(), [])
  const [matrix] = useState(() => {
    const position = props.position || [0, 0, 0]
    const rotation = props.rotation || [0, 0, 0]
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2]))
    const matrix = new THREE.Matrix4()
    matrix.compose(new THREE.Vector3(position[0], position[1], position[2]), quaternion, new THREE.Vector3(1, 1, 1))
    return matrix
  })
  const [vec] = useState(() => new THREE.Vector3())
  const rot = new THREE.Quaternion()
  const scl = new THREE.Vector3()
  const obj: any = useRef()
  const pointer: any = useRef()
  const [xAxis, setXAxis] = useState(true)
  const [zAxis, setZAxis] = useState(true)
  useFixedJoint(pointer, obj, [
    [0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0],
    [0, 0, 0, 1]
  ])
  const handleClick = (e: any) => {
    e.stopPropagation();
    props.setIsDoubleClickedModel(false)
    const formattedArray = Array(props.modelCount).fill(false);
    formattedArray[modelIndex] = true;
    props.setClickOutline(formattedArray);
    if (!props.clickOutline) props.setSelectedMesh("null");
    // setSelectedMesh(props.item);
    setSeletedModel(props.item);
    props.setClickedModel(e.eventObject.children[1]);
    setSelectedModelID(modelIndex)
    setSelectedID(selectedID ? null : id)
  }
  let tempClickedModel: any = null;
  // useEffect(() => {
  //   if (props.clickedModel !== null && !props.clickedModel?.children?.length) {
  //     props.clickedModel?.children?.[0]?.children?.[0]?.children?.map(
  //       (item: any, index: any) => {
  //         item.material = item.material.clone();
  //         item.material.color = new THREE.Color("white");
  //       }
  //     );
  //     const meshTemp = props.clickedModel?.children?.[0]?.children?.[0]?.children.find(
  //       (mesh: any) => mesh.name === clickedComponent
  //     );
  //     if (meshTemp) {
  //       meshTemp.material = meshTemp.material.clone();
  //       meshTemp.material.color = new THREE.Color("red");
  //       tempClickedModel = clickedComponent;
  //       props.setMesh(meshTemp);
  //     }
  //   }
  // }, [clickedComponent]);
  const handleRotateBtnClick = (degree: any) => {
    const currentRot = (2 * Math.acos(obj.current?.rotation().w) * (180 / Math.PI) + degree) % 360;
    const newQuaternion = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(currentRot));
    obj.current?.setRotation(newQuaternion);
    const newMatrix = new THREE.Matrix4();
    newMatrix.compose(
      obj.current?.translation() || new THREE.Vector3(),
      newQuaternion,
      new THREE.Vector3(1, 1, 1)
    );
    matrix.copy(newMatrix);
  }
  return (
    <>
      {id === selectedID && (
        <PivotControls
          offset={[0, 0.5, 0]}
          lineWidth={3}
          axisColors={["black", "#292f28", "black"]}
          annotations
          opacity={0.6}
          matrix={matrix}
          scale={1}
          activeAxes={[xAxis, false, zAxis]}
          depthTest={false}
          onDrag={(local) => {
            local.decompose(vec, rot, scl)
            obj.current?.setRotation(rot)
            pointer.current?.setNextKinematicTranslation(vec)
          }}
          onDragEnd={() => {
            matrix.setPosition(vec.copy(obj.current?.translation()))
            setIsOrbitState(true)
          }}
        >
          <Html distanceFactor={4}>
            <button className="htmlContent2" onClick={() => { handleRotateBtnClick(90) }}>90"</button>
          </Html>
        </PivotControls >
      )
      }
      <Select enabled={props.clickOutline[modelIndex]}>
        <group onClick={handleClick} {...props} >
          <RigidBody canSleep={false} type="kinematicPosition" ref={pointer} />
          <RigidBody
            ref={obj}
            {...(id != selectedID ? { type: "fixed" } : { type: "dynamic" })}
            ccd
            canSleep={false}
            colliders={false}
            enabledRotations={[false, false, false]}
          >
            {children}
          </RigidBody>
        </group>
      </Select>
    </>
  )
}

