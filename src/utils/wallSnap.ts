// src/utils/wallSnap.ts
import * as THREE from "three";
import { findNearestObject } from './objectSnap';

// Einstellungen
export const SNAP_THRESHOLD = 0.5; // Snap-Distanz in Einheiten (2D-Abstand)

/**
 * Wandeinrasten: Findet den nächsten Punkt auf einer Wand
 * Verbesserte Version mit Y-Koordinate-Erhaltung
 */
export function findNearestWallPoint(
  position: THREE.Vector3, 
  roomSize: any
): { position: THREE.Vector3, wallType: string } | null {
  if (!roomSize) return null;
  
  // Wand-Positionen
  const frontWallZ = 0; // Frontale Wand
  const backWallZ = -1 * roomSize.length * 7.6 / 600 + 0.5; // Hintere Wand
  const leftWallX = roomSize.width * 7.8 / 600 / 2 - 0.7; // Linke Wand 
  const rightWallX = -1 * roomSize.width * 7.8 / 600 / 2 + 0.5; // Rechte Wand
  
  // Feste Wand-Anpassungen
  const WALL_ADJUST = {
    front: -0.2,  // Für die vordere Wand (nach hinten)
    back: 0.2,    // Für die hintere Wand (nach vorne)
    left: 0.2,    // Für die linke Wand (nach rechts)
    right: -0.2   // Für die rechte Wand (nach links)
  };
  
  // Erstelle eine Kopie der Position für das Snapping
  // Wichtig: Y-Koordinate beibehalten
  const snappedPosition = position.clone();
  
  // Berechne den 2D-Abstand zu jeder Wand (nur X-Z-Ebene)
  const distToFront = Math.abs(position.z - frontWallZ);
  const distToBack = Math.abs(position.z - backWallZ);
  const distToLeft = Math.abs(position.x - leftWallX);
  const distToRight = Math.abs(position.x - rightWallX);
  
  // Debug-Ausgaben für die Wandabstände
  /*console.log("Wandabstände:", {
    vorne: distToFront.toFixed(2),
    hinten: distToBack.toFixed(2),
    links: distToLeft.toFixed(2),
    rechts: distToRight.toFixed(2),
    threshold: SNAP_THRESHOLD
  });*/
  
  // Prüfe, ob wir nahe genug an einer Wand sind
  let snappedToWall = false;
  let wallType = "";
  
  // Prüfen wir alle Wände der Reihe nach
  if (distToFront <= SNAP_THRESHOLD) {
    // Angepasste Position für die vordere Wand
    snappedPosition.z = frontWallZ + WALL_ADJUST.front;
    wallType = "front";
    snappedToWall = true;
    //console.log("Snap zur vorderen Wand");
  } 
  else if (distToBack <= SNAP_THRESHOLD) {
    // Angepasste Position für die hintere Wand
    snappedPosition.z = backWallZ + WALL_ADJUST.back;
    wallType = "back";
    snappedToWall = true;
    //console.log("Snap zur hinteren Wand");
  } 
  
  if (distToLeft <= SNAP_THRESHOLD) {
    // Angepasste Position für die linke Wand
    snappedPosition.x = leftWallX + WALL_ADJUST.left;
    wallType = wallType || "left"; // Behalte einen möglichen früheren Typ bei
    snappedToWall = true;
    //console.log("Snap zur linken Wand");
  } 
  else if (distToRight <= SNAP_THRESHOLD) {
    // Angepasste Position für die rechte Wand
    snappedPosition.x = rightWallX + WALL_ADJUST.right;
    wallType = wallType || "right"; // Behalte einen möglichen früheren Typ bei
    snappedToWall = true;
    //console.log("Snap zur rechten Wand");
  }
  
  if (snappedToWall) {
    //console.log(`[WAND-SNAP] Erfolg - Typ: ${wallType}`);
    //console.log(`[WAND-SNAP] Position: [${snappedPosition.x.toFixed(2)}, ${snappedPosition.y.toFixed(2)}, ${snappedPosition.z.toFixed(2)}]`);
    return { position: snappedPosition, wallType: wallType };
  }
  
  return null;
}

/**
 * Erweiterte Snap-Funktion die sowohl Wände als auch Objekte berücksichtigt
 * Objektsnapping wird priorisiert
 */
export function findSnapTarget(
  position: THREE.Vector3,
  roomSize: any,
  currentObjUuid: string,
  objectsPositions: Record<string, THREE.Vector3>,
  objectWidth: number = 0.6,
  objectDepth: number = 0.4
): { position: THREE.Vector3, snapType: string, targetId?: string } | null {
  // Zuerst prüfen wir das Einrasten an anderen Objekten (Priorität)
  const objectSnap = findNearestObject(
    position, 
    currentObjUuid, 
    objectsPositions,
    objectWidth,
    objectDepth
  );
  
  // Dann prüfen wir das Einrasten an Wänden
  const wallSnap = findNearestWallPoint(position, roomSize);
  
  // Entscheiden, welches Snap-Ziel wir verwenden
  if (objectSnap) {
    // Objekt-Snap hat immer Vorrang
    return {
      position: objectSnap.position,
      snapType: 'object',
      targetId: objectSnap.targetUuid
    };
  }
  // Nur Wand-Snap gefunden
  else if (wallSnap) {
    return {
      position: wallSnap.position,
      snapType: `wall-${wallSnap.wallType}`
    };
  }
  
  // Kein Snap-Ziel gefunden
  return null;
}