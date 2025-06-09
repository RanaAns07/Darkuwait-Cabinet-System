// Movable.tsx - Komplette Version mit Wall-Orientierungs-Fix
import { Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { RigidBody, useFixedJoint } from "@react-three/rapier";
import { v4 as uuidv4 } from "uuid";
import * as THREE from "three";
import { useModelStore } from "../../store/modelSlice";
import { Select } from "@react-three/postprocessing";
import { useFrame } from "@react-three/fiber";
import { useConfiguratorStore } from "../../store/configuratorSlice";
import { useIndexStore } from "../../store/indexSlice";
import { useThree } from "@react-three/fiber";
import { findSnapTarget } from "../../utils/wallSnap";

const GLOBAL_OBJECT_POSITIONS: Record<string, THREE.Vector3> = {};

export function Movable({ selectedID, setSelectedID, modelIndex, setSelectedModelID, children, ...props }: any) {
  const setIsOrbitState = useIndexStore((select: any) => select.setIsOrbitState);
  const setSeletedModel = useModelStore((select: any) => select.setSeletedModel);
  const roomSize = useConfiguratorStore((select: any) => select.roomSize);
  const [activeObjectPositions, setActiveObjectPositions] = useState<Record<string, THREE.Vector3>>({});
  const [lastSnapUuid, setLastSnapUuid] = useState<string | null>(null);
  const [snapDirection, setSnapDirection] = useState<'left' | 'right' | null>(null);
  
  // ✅ NEUE Wall-Orientierungs-States
  const [baseWallRotation, setBaseWallRotation] = useState<THREE.Quaternion>(new THREE.Quaternion());
  const [currentWallType, setCurrentWallType] = useState<'front' | 'back' | 'left' | 'right'>('front');
  const [rotationSteps, setRotationSteps] = useState(0); // Relative Rotations-Schritte
  
  // States für Snapping
  const { viewport, camera } = useThree();
  const [screenSize, setScreenSize] = useState('desktop');

  useEffect(() => {
    const updateScreenSize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, []);

  // Hilfsfunktion für Raumgrenzen
  const getRoomBounds = () => {
    if (!roomSize) return null;
    return {
      frontWallZ: 0,
      backWallZ: -1 * roomSize.length * 7.6 / 600 + 0.5,
      leftWallX: roomSize.width * 7.8 / 600 / 2 - 0.7,
      rightWallX: -1 * roomSize.width * 7.8 / 600 / 2 + 0.5
    };
  };

  // ✅ KORRIGIERTE Wall-Utility-Funktionen - Rücken ENTGEGEN der Wand
  const getWallRotation = (wallType: 'front' | 'back' | 'left' | 'right') => {
    const rotations = {
      'front': 0,              // 0° - Rücken entgegen Front-Wand (schaut zur Front-Wand)
      'back': Math.PI,         // 180° - Rücken entgegen Back-Wand (schaut zur Back-Wand)
      'left': -Math.PI / 2,    // -90° - Rücken entgegen linker Wand (schaut zur linken Wand)
      'right': Math.PI / 2     // 90° - Rücken entgegen rechter Wand (schaut zur rechten Wand)
    };
    return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotations[wallType]);
  };

  const determineWallFromPosition = (position: THREE.Vector3): 'front' | 'back' | 'left' | 'right' => {
    const bounds = getRoomBounds();
    if (!bounds) return 'front';
    
    const distanceToFront = Math.abs(position.z - bounds.frontWallZ);
    const distanceToBack = Math.abs(position.z - bounds.backWallZ);  
    const distanceToLeft = Math.abs(position.x - bounds.leftWallX);
    const distanceToRight = Math.abs(position.x - bounds.rightWallX);
    
    const minDistance = Math.min(distanceToFront, distanceToBack, distanceToLeft, distanceToRight);
    
    if (minDistance === distanceToFront) return 'front';
    if (minDistance === distanceToBack) return 'back';
    if (minDistance === distanceToLeft) return 'left';
    return 'right';
  };

  const snapToNearestWall = (position: THREE.Vector3): { position: THREE.Vector3, wallType: 'front' | 'back' | 'left' | 'right' } => {
    const bounds = getRoomBounds();
    if (!bounds) return { position: position.clone(), wallType: 'front' };
    
    const wallType = determineWallFromPosition(position);
    const snappedPosition = position.clone();
    const objectDepth = 0.3; // Abstand zur Wand
    
    switch(wallType) {
      case 'front':
        snappedPosition.z = bounds.frontWallZ + objectDepth;
        // X-Position beibehalten für Links/Rechts-Bewegung an Front-Wand
        break;
      case 'back':
        snappedPosition.z = bounds.backWallZ - objectDepth;
        // X-Position beibehalten für Links/Rechts-Bewegung an Back-Wand
        break;
      case 'left':
        snappedPosition.x = bounds.leftWallX - objectDepth;
        // Z-Position beibehalten für Vor/Zurück-Bewegung an linker Wand
        break;
      case 'right':
        snappedPosition.x = bounds.rightWallX + objectDepth;
        // Z-Position beibehalten für Vor/Zurück-Bewegung an rechter Wand
        break;
    }
    
    return { position: snappedPosition, wallType };
  };

  // ✅ ÜBERARBEITETES Initial Setup mit Wall-Snapping
  useEffect(() => {
    if (!props.item || !props.item.uuid) return;

    let initialPosition = new THREE.Vector3(
      props.position ? props.position[0] : 0,
      props.position ? props.position[1] : 0,
      props.position ? props.position[2] : 0
    );

    // ✅ AUTOMATISCH an nächste Wand snappen
    const { position: snappedPosition, wallType } = snapToNearestWall(initialPosition);
    
    // ✅ Korrekte Wand-Rotation setzen
    const wallRotation = getWallRotation(wallType);
    
    // ✅ States setzen - FIX für clone() Error
    setCurrentWallType(wallType);
    setBaseWallRotation(new THREE.Quaternion().copy(wallRotation));
    setCurrentObjectRotation(new THREE.Quaternion().copy(wallRotation));
    setRotationSteps(0);
    
    // ✅ Position und Rotation anwenden
    setActiveObjectPositions(prev => ({
      ...prev,
      [props.item.uuid]: snappedPosition
    }));
    
    GLOBAL_OBJECT_POSITIONS[props.item.uuid] = snappedPosition;
    
    console.log(`🏠 Object placed at ${wallType} wall with rotation:`, wallRotation);

    return () => {
      setActiveObjectPositions(prev => {
        const newState = { ...prev };
        delete newState[props.item.uuid];
        return newState;
      });
      delete GLOBAL_OBJECT_POSITIONS[props.item.uuid];
    };
  }, [props.item?.uuid, props.position, roomSize]);

  useEffect(() => {
    (window as any).GLOBAL_OBJECT_POSITIONS = GLOBAL_OBJECT_POSITIONS;
  }, []);

  useEffect(() => {
    const syncedPositions: Record<string, THREE.Vector3> = {};
    Object.entries(GLOBAL_OBJECT_POSITIONS).forEach(([uuid, pos]) => {
      syncedPositions[uuid] = pos;
    });
    setActiveObjectPositions(syncedPositions);
  }, [Object.keys(GLOBAL_OBJECT_POSITIONS).length]);

  // States für Snapping
  const [isSnapping, setIsSnapping] = useState<boolean>(false);
  const [snapPoint, setSnapPoint] = useState<THREE.Vector3 | null>(null);
  const [currentWallTypeSnap, setCurrentWallTypeSnap] = useState<string | null>(null);
  const [snapType, setSnapType] = useState<string | null>(null);
  const [snapTargetId, setSnapTargetId] = useState<string | null>(null);

  // Standardstates
  const id = useMemo(() => uuidv4(), []);

  const [matrix] = useState(() => {
    const position = props.position || [0, 0, 0];
    const rotation = props.rotation || [0, 0, 0];
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2]));
    const matrix = new THREE.Matrix4();
    matrix.compose(new THREE.Vector3(position[0], position[1], position[2]), quaternion, new THREE.Vector3(1, 1, 1));
    return matrix;
  });

  const [vec] = useState(() => new THREE.Vector3());
  const rot = new THREE.Quaternion();
  const scl = new THREE.Vector3();

  const obj: any = useRef();
  const pointer: any = useRef();
  const indicatorRef = useRef<THREE.Mesh>(null);
  const [xAxis, setXAxis] = useState(true);
  const [zAxis, setZAxis] = useState(true);

  // Verbesserte Bewegungs-Refs mit Snap-Lock und Kamera-Lock
  const isDragging = useRef(false);
  const dragPlane = useRef(new THREE.Plane());
  const dragOffset = useRef(new THREE.Vector3());
  const dragIntersect = useRef(new THREE.Vector3());
  const dragTimeout = useRef<NodeJS.Timeout | null>(null);
  const dragStartPos = useRef(new THREE.Vector3());
  const lastMousePosition = useRef(new THREE.Vector2());
  const dragVelocity = useRef(new THREE.Vector3());
  const lastFrameTime = useRef(Date.now());
  const smoothingFactor = useRef(0.15);
  const isCurrentlySnapped = useRef(false);
  const snapLockPosition = useRef(new THREE.Vector3());
  const cameraLockActive = useRef(false);
  const cameraLockTimeout = useRef<NodeJS.Timeout | null>(null);

  // Konstanten für besseres Snapping
  const LONG_PRESS_DURATION = 200;
  const DRAG_SENSITIVITY = 1.2;
  const VELOCITY_DAMPING = 0.92;
  const MIN_VELOCITY = 0.001;
  const SNAP_SENSITIVITY = 1.5;
  const MAX_SNAP_DISTANCE = 0.8;
  const MAX_WALL_SNAP_DISTANCE = 1.2;
  const MAX_OBJECT_SNAP_DISTANCE = 0.6;

  const [dragReady, setDragReady] = useState(false);
  const [highlightScale, setHighlightScale] = useState(1);

  // Sichere Kamera-Lock Funktionen
  const lockCamera = (reason: string, duration?: number) => {
    console.log(`🔒 CAMERA LOCKED: ${reason}`);
    cameraLockActive.current = true;
    setIsOrbitState(false);
    
    if (duration) {
      if (cameraLockTimeout.current) {
        clearTimeout(cameraLockTimeout.current);
      }
      cameraLockTimeout.current = setTimeout(() => {
        unlockCamera(`Auto-unlock after ${duration}ms`);
      }, duration);
    }
  };

  const unlockCamera = (reason: string) => {
    console.log(`🔓 CAMERA UNLOCKED: ${reason}`);
    cameraLockActive.current = false;
    setIsOrbitState(true);
    
    if (cameraLockTimeout.current) {
      clearTimeout(cameraLockTimeout.current);
      cameraLockTimeout.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (cameraLockTimeout.current) {
        clearTimeout(cameraLockTimeout.current);
      }
    };
  }, []);

  // KRITISCH: Kamera sperren wenn Objekt ausgewählt
  useEffect(() => {
    if (selectedID === id) {
      lockCamera("Object selected - camera locked for interaction");
    } else if (cameraLockActive.current) {
      unlockCamera("Object deselected - releasing camera");
    }
  }, [selectedID, id]);

  // Effect für Highlight und Kamera-Management
  useEffect(() => {
    setHighlightScale(dragReady ? 1.05 : 1);
    if (dragReady) {
      lockCamera("Drag ready - preventing camera movement");
    }
  }, [dragReady]);

  useFixedJoint(pointer, obj, [
    [0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0],
    [0, 0, 0, 1]
  ]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    props.setIsDoubleClickedModel(false);
    const formattedArray = Array(props.clickOutline.length).fill(false);
    formattedArray[modelIndex] = true;
    props.setClickOutline(formattedArray);
    if (!props.clickOutline) props.setSelectedMesh("null");
    setSeletedModel(props.item);
    props.setClickedModel(e.eventObject.children[1]);
    setSelectedModelID(modelIndex);
    setSelectedID(selectedID ? null : id);
    
    if (selectedID !== id) {
      lockCamera("Object clicked - camera locked immediately");
    }
  };

  const [currentSnapState, setCurrentSnapState] = useState<{
    isSnapping: boolean;
    snapPoint: THREE.Vector3;
    snapType: string | null;
    targetUuid: string | null;
    wallType: string | null;
  } | null>(null);

  // State für die aktuelle Rotation
  const [currentRotationStep, setCurrentRotationStep] = useState(0);
  const [currentObjectRotation, setCurrentObjectRotation] = useState(new THREE.Quaternion());

  // ✅ ÜBERARBEITETER Rotation Handler mit Wall-Awareness
  const handleRotateBtnClick = (degree: number) => {
    if (!obj.current) return;

    lockCamera("Object rotation - camera locked", 500);

    // ✅ Relative Rotation basierend auf aktueller Wand
    const nextSteps = (rotationSteps + 1) % 4;
    const relativeRotationRad = THREE.MathUtils.degToRad(nextSteps * 90);
    
    // ✅ Neue Rotation = Base-Wall-Rotation + Relative Rotation - FIX für clone() Error
    const relativeRotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), relativeRotationRad);
    const finalRotation = new THREE.Quaternion().copy(baseWallRotation).multiply(relativeRotation);

    const currentRapierQuat = obj.current.rotation();
    const startQuaternion = new THREE.Quaternion(
      currentRapierQuat.x,
      currentRapierQuat.y, 
      currentRapierQuat.z,
      currentRapierQuat.w
    );

    let startTime = Date.now();
    const duration = 300;

    const animateRotation = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const tempQuaternion = new THREE.Quaternion();
      tempQuaternion.slerpQuaternions(startQuaternion, finalRotation, easeProgress);
      obj.current?.setRotation(tempQuaternion);

      if (progress < 1) {
        requestAnimationFrame(animateRotation);
      } else {
        setRotationSteps(nextSteps);
        setCurrentObjectRotation(new THREE.Quaternion().copy(finalRotation));
        console.log(`🔄 Object rotated ${degree}° relative to ${currentWallType} wall`);
      }
    };

    animateRotation();
  };

  // Vereinfachtes aber effektives useFrame mit Kamera-Schutz
  useFrame((state, delta) => {
    // Snap-Indikator Animation
    if (isSnapping && snapPoint && indicatorRef.current) {
      const material = indicatorRef.current.material as THREE.MeshBasicMaterial;
      if (material) {
        const pulse = 0.4 + Math.sin(state.clock.elapsedTime * 6) * 0.3;
        material.opacity = pulse;
      }
    }

    // KRITISCH: Kein Momentum wenn gesnapped!
    if (isCurrentlySnapped.current) {
      const currentPos = obj.current?.translation();
      if (currentPos && snapLockPosition.current.distanceTo(currentPos) > 0.001) {
        console.log(`🔒 ENFORCING SNAP LOCK: Correcting position drift`);
        pointer.current?.setNextKinematicTranslation(snapLockPosition.current);
      }
      dragVelocity.current.set(0, 0, 0);
      return;
    }

    // KRITISCH: Kein Momentum wenn Objekt ausgewählt ist
    if (selectedID === id) {
      dragVelocity.current.set(0, 0, 0);
      return;
    }

    // Momentum-basierte Nachbewegung
    if (!isDragging.current && 
        !isSnapping && 
        !currentSnapState?.isSnapping && 
        selectedID !== id &&
        dragVelocity.current.length() > MIN_VELOCITY) {
      
      const currentPos = obj.current?.translation();
      if (currentPos) {
        dragVelocity.current.multiplyScalar(VELOCITY_DAMPING);
        
        const newPos = new THREE.Vector3(
          currentPos.x + dragVelocity.current.x * delta,
          currentPos.y,
          currentPos.z + dragVelocity.current.z * delta
        );
        
        // ✅ REDUZIERT: Wall-Snapping nur bei Momentum, nicht bei normaler Bewegung
        if (dragVelocity.current.length() < MIN_VELOCITY) {
          // Nur beim finalen Stopp zur Wand snappen
          const { position: wallSnappedPos } = snapToNearestWall(newPos);
          pointer.current?.setNextKinematicTranslation(wallSnappedPos);
          dragVelocity.current.set(0, 0, 0);
        } else {
          // Normale Momentum-Bewegung ohne Wall-Snapping
          pointer.current?.setNextKinematicTranslation(newPos);
        }
      }
    }
  });

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    
    lockCamera("Pointer down - interaction started");
    
    if (id !== selectedID) {
      handleClick(e);
    }
    
    setSnapDirection(null);
    
    isCurrentlySnapped.current = false;
    snapLockPosition.current.set(0, 0, 0);
    
    const pos = obj.current?.translation();
    if (!pos) return;

    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    if (Math.abs(cameraDirection.y) > 0.7) {
      dragPlane.current.set(new THREE.Vector3(0, 1, 0), -pos.y);
    } else {
      dragPlane.current.set(new THREE.Vector3(0, 0, 1), -pos.z);
    }

    e.ray.intersectPlane(dragPlane.current, dragIntersect.current);
    dragOffset.current.copy(new THREE.Vector3(pos.x, pos.y, pos.z)).sub(dragIntersect.current);
    dragStartPos.current.copy(pos);
    
    lastMousePosition.current.set(e.clientX || 0, e.clientY || 0);
    dragVelocity.current.set(0, 0, 0);
    lastFrameTime.current = Date.now();

    if (e.target?.setPointerCapture) {
      e.target.setPointerCapture(e.pointerId);
    }

    dragTimeout.current = setTimeout(() => {
      isDragging.current = true;
      setDragReady(true);
      lockCamera("Dragging started - camera locked during drag");
    }, LONG_PRESS_DURATION);
  };

  // ✅ ERWEITERTE handlePointerMove mit Wall-Snapping
  const handlePointerMove = (e: any) => {
    if (!isDragging.current) return;
    
    if (!cameraLockActive.current) {
      lockCamera("Movement detected - ensuring camera lock");
    }
    
    e.stopPropagation();

    const currentTime = Date.now();
    const deltaTime = currentTime - lastFrameTime.current;
    lastFrameTime.current = currentTime;

    e.ray.intersectPlane(dragPlane.current, dragIntersect.current);
    
    const targetPos = new THREE.Vector3().copy(dragIntersect.current).add(dragOffset.current);
    
    let rawPosition = new THREE.Vector3();
    const currentPos = obj.current?.translation();
    
    if (currentPos) {
      const deltaX = (targetPos.x - dragStartPos.current.x) * DRAG_SENSITIVITY;
      const deltaZ = (targetPos.z - dragStartPos.current.z) * DRAG_SENSITIVITY;
      
      rawPosition.set(
        dragStartPos.current.x + deltaX,
        dragStartPos.current.y,
        dragStartPos.current.z + deltaZ
      );
    } else {
      rawPosition.copy(targetPos);
    }

    let finalPosition = rawPosition.clone();
    
    if (roomSize) {
      const snapTarget = new THREE.Vector3(rawPosition.x, dragStartPos.current.y, rawPosition.z);
      const snap = findSnapTarget(snapTarget, roomSize, props.item.uuid, GLOBAL_OBJECT_POSITIONS);

      if (snap) {
        const snapDistance = snapTarget.distanceTo(snap.position);
        let maxAllowedDistance = MAX_SNAP_DISTANCE;
        
        if (snap.snapType.startsWith('wall')) {
          maxAllowedDistance = MAX_WALL_SNAP_DISTANCE;
        } else if (snap.targetId) {
          maxAllowedDistance = MAX_OBJECT_SNAP_DISTANCE;
        }
        
        if (snapDistance <= maxAllowedDistance) {
          console.log(`🎯 SNAPPING ACCEPTED: ${snap.snapType} at position:`, snap.position);
          
          isCurrentlySnapped.current = true;
          snapLockPosition.current.copy(snap.position);
          finalPosition.copy(snap.position);
          
          dragVelocity.current.set(0, 0, 0);
          lockCamera("Snapping active - camera locked");
          
          setCurrentSnapState({
            isSnapping: true,
            snapPoint: new THREE.Vector3().copy(snap.position),
            snapType: snap.snapType,
            targetUuid: snap.targetId ?? null,
            wallType: snap.snapType.startsWith("wall-") ? snap.snapType.split("-")[1] : null,
          });

          setIsSnapping(true);
          setSnapPoint(new THREE.Vector3().copy(snap.position));
          setSnapType(snap.snapType);
          setCurrentWallTypeSnap(snap.snapType.startsWith("wall-") ? snap.snapType.split("-")[1] : null);
          setSnapTargetId(snap.targetId ?? null);
          
          if (snap.targetId) {
            setLastSnapUuid(snap.targetId);
          }

          if (snap.snapType.includes('left')) {
            setSnapDirection('left');
          } else if (snap.snapType.includes('right')) {
            setSnapDirection('right');
          }
        } else {
          handleNoSnap();
        }
      } else {
        handleNoSnap();
      }
    }

    function handleNoSnap() {
      if (isCurrentlySnapped.current) {
        isCurrentlySnapped.current = false;
      }
      
      setCurrentSnapState(null);
      setIsSnapping(false);
      setSnapPoint(null);
      setSnapType(null);
      setCurrentWallTypeSnap(null);
      setSnapTargetId(null);
      setSnapDirection(null);
      
      const currentVec = new THREE.Vector3(currentPos.x, currentPos.y, currentPos.z);
      const movement = new THREE.Vector3().subVectors(rawPosition, currentVec);
      
      if (deltaTime > 0) {
        dragVelocity.current.lerp(movement.multiplyScalar(1000 / deltaTime), 0.3);
      }
      
      // ✅ ENTFERNT: Kein aggressives Wall-Snapping während Bewegung
      // Lass das Objekt frei bewegen - Wall-Snapping nur am Ende
      finalPosition = currentVec.lerp(rawPosition, 0.6);
      
      // ✅ Rotation nur beibehalten, nicht neu setzen
      obj.current?.setRotation(currentObjectRotation);
    }

    // ✅ Rotation während Snapping beibehalten
    if (isCurrentlySnapped.current) {
      obj.current?.setRotation(currentObjectRotation);
    }

    pointer.current?.setNextKinematicTranslation(finalPosition);
    vec.copy(finalPosition);
  };

  // ✅ ERWEITERTE handlePointerUp mit finaler Wall-Snapping
  const handlePointerUp = (e?: any) => {
    if (dragTimeout.current) {
      clearTimeout(dragTimeout.current);
      dragTimeout.current = null;
    }
    
    if (!isDragging.current) {
      setDragReady(false);
      setHighlightScale(1);
      if (selectedID !== id) {
        unlockCamera("Pointer up - no active interaction");
      }
      return;
    }
    
    isDragging.current = false;
    setDragReady(false);
    setHighlightScale(1);
    
    dragVelocity.current.set(0, 0, 0);
    
    let finalPosition = new THREE.Vector3();
    
    if (isCurrentlySnapped.current && snapLockPosition.current) {
      finalPosition.copy(snapLockPosition.current);
      console.log(`🔒 FINAL SNAP LOCK: Object locked at snap position`, finalPosition);
      pointer.current?.setNextKinematicTranslation(finalPosition);
    } else {
      const currentPos = obj.current?.translation();
      if (currentPos) {
        // ✅ FINALE Wall-Snapping
        const { position: wallSnappedPos, wallType } = snapToNearestWall(currentPos);
        finalPosition = wallSnappedPos;
        
        // ✅ Finale Rotation für neue Wand - FIX für clone() Error
        if (wallType !== currentWallType) {
          const newWallRotation = getWallRotation(wallType);
          const relativeRotationRad = THREE.MathUtils.degToRad(rotationSteps * 90);
          const relativeRotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), relativeRotationRad);
          const newFinalRotation = new THREE.Quaternion().copy(newWallRotation).multiply(relativeRotation);
          
          setCurrentWallType(wallType);
          setBaseWallRotation(new THREE.Quaternion().copy(newWallRotation));
          setCurrentObjectRotation(new THREE.Quaternion().copy(newFinalRotation));
          
          obj.current?.setRotation(newFinalRotation);
        }
        
        pointer.current?.setNextKinematicTranslation(finalPosition);
        console.log(`📍 Object finalized at ${wallType} wall:`, finalPosition);
      } else {
        if (selectedID !== id) {
          unlockCamera("Error - emergency camera unlock");
        }
        return;
      }
    }
    
    setActiveObjectPositions(prev => ({
      ...prev,
      [props.item.uuid]: finalPosition
    }));

    GLOBAL_OBJECT_POSITIONS[props.item.uuid] = finalPosition;
    matrix.setPosition(finalPosition);
    pointer.current?.setNextKinematicTranslation(finalPosition);

    setTimeout(() => {
      isCurrentlySnapped.current = false;
      snapLockPosition.current.set(0, 0, 0);
      
      setLastSnapUuid(null);
      setIsSnapping(false);
      setSnapPoint(null);
      setSnapType(null);
      setCurrentWallTypeSnap(null);
      setSnapTargetId(null);
      setSnapDirection(null);
      setCurrentSnapState(null);
      
      dragVelocity.current.set(0, 0, 0);
      
      if (selectedID !== id) {
        unlockCamera("Interaction completed - object deselected");
      }
    }, 200);

    if (e && e.target?.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }
  };

  // ✅ DEBUG-LOGGING für Wall-States
  useEffect(() => {
    console.log(`🏠 Current Wall: ${currentWallType}, Rotation Steps: ${rotationSteps}`);
  }, [currentWallType, rotationSteps]);

  return (
    <>
      {id === selectedID && (
        <Html
          distanceFactor={4}
          position={[
            screenSize === 'mobile' ? +0.3 : screenSize === 'tablet' ? +0.3 : +0.2,
            screenSize === 'mobile' ? 1.4 : screenSize === 'tablet' ? 1.4 : 2,
            0,
          ]}
          center
        >
          <button className="htmlContent2" onClick={() => { handleRotateBtnClick(90); }}>90°</button>
        </Html>
      )}
      {selectedID === id && !dragReady && null}
      {dragReady && (
        <Html distanceFactor={4} position={[0, 1.6, 0]} center>
          <div className="dragReadyTag">Move</div>
        </Html>
      )}

      {/* Erweiterte Snap-Indikatoren für bessere Sichtbarkeit */}
      {currentSnapState && currentSnapState.isSnapping && (
        <>
          {/* Hauptindikator mit Typ-Information */}
          <mesh position={currentSnapState.snapPoint}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial
              color={
                currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : 
                currentSnapState.targetUuid ? "#ff4444" : "#44ff44"
              }
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Bodenmarkierung mit verbesserter Sichtbarkeit */}
          <group
            position={[
              currentSnapState.snapPoint.x,
              0.01,
              currentSnapState.snapPoint.z
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            {/* Basis-Ring */}
            <mesh>
              <ringGeometry args={[0.12, 0.16, 32]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#44aaff" : 
                  currentSnapState.targetUuid ? "#ff4444" : "#44ff44"
                }
                transparent
                opacity={0.6}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Animierter äußerer Ring */}
            <mesh ref={indicatorRef}>
              <ringGeometry args={[0.18, 0.22, 32]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#66ccff" : 
                  currentSnapState.targetUuid ? "#ff6666" : "#66ff66"
                }
                transparent
                opacity={0.4}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Zentrale Punkt-Markierung */}
            <mesh>
              <circleGeometry args={[0.04, 16]} />
              <meshBasicMaterial
                color={
                  currentSnapState.snapType?.startsWith('wall') ? "#ffffff" : 
                  currentSnapState.targetUuid ? "#ffffff" : "#ffffff"
                }
                transparent
                opacity={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* Debug-Info für Entwicklung */}
          {currentSnapState.snapType && (
            <Html
              position={[
                currentSnapState.snapPoint.x,
                currentSnapState.snapPoint.y + 0.3,
                currentSnapState.snapPoint.z
              ]}
              center
            >
              <div style={{
                background: 'rgba(0,0,0,0.8)',
                color: 'white',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '10px',
                pointerEvents: 'none'
              }}>
                {currentSnapState.snapType}
                {currentSnapState.targetUuid && ` → ${currentSnapState.targetUuid.slice(0,8)}`}
              </div>
            </Html>
          )}
        </>
      )}

      {/* ✅ NEUER Wall-Debug-Indikator (optional, für Development) */}
      {selectedID === id && (
        <Html
          position={[0, 2.2, 0]}
          center
        >
          <div style={{
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '6px',
            fontSize: '12px',
            pointerEvents: 'none'
          }}>
            Wall: {currentWallType} | Steps: {rotationSteps}
          </div>
        </Html>
      )}

      <Select enabled={props.clickOutline[modelIndex]}>
        <group
          scale={highlightScale}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          {...props}
        >
          <RigidBody canSleep={false} type="kinematicPosition" ref={pointer} />
          <RigidBody
            ref={obj}
            {...(id !== selectedID ? { type: "fixed" } : { type: "dynamic" })}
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
  );
}

  
