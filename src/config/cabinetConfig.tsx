import { useGLTF, useTexture } from "@react-three/drei";
import { getAllDesignModels } from "../api/modelApi"
import { useIndexStore } from "../store/indexSlice";

export const cabinetConfig = async () => {
  const setIsLoading = useIndexStore(select => select.setIsLoading);
  // setIsLoading(true);
  console.log("model loading start");
  const designModels = await getAllDesignModels();
  console.log("fecthing success!", designModels);
  designModels.forEach((element: any) => {
    useGLTF.preload(element.modelUrl);
    console.log(element.modelUrl, "is loaded!");

    new Image().onload = element.thumbnailSrc;
    new Image().src = element.thumbnailSrc;
    // new Promise((resolve, reject) => {
    //   const img = new Image();
    //   img.onload = () => resolve(element.thumbnailSrc);
    //   img.onerror = () => reject();
    //   img.src = element.thumbnailSrc;
    // })
  });
  console.log("model loading end");
  // setIsLoading(false);
  return designModels;
}
// export const CABINET_ITEMS: any = getAllDesignModels();
// // [
// //   {
// //     id: 'cabinet1',
// //     name: ' Cabinet 1',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet1.jpg',
// //     modelUrl: 'models/cabinets/cabinet1.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 0,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet2',
// //     name: ' Cabinet 2',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet2.jpg',
// //     modelUrl: 'models/cabinets/cabinet2.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,

// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 0,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet3',
// //     name: ' Cabinet 3',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet3.jpg',
// //     modelUrl: 'models/cabinets/cabinet3.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 5,
// //       Drawer: 0,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet4',
// //     name: ' Cabinet 3',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet4.jpg',
// //     modelUrl: 'models/cabinets/cabinet4.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 8,
// //       Drawer: 0,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet5',
// //     name: ' Cabinet 5',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet5.jpg',
// //     modelUrl: 'models/cabinets/cabinet5.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 2,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet6',
// //     name: ' Cabinet 6',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet6.jpg',
// //     modelUrl: 'models/cabinets/cabinet6.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 1,
// //       Drawer: 4,
// //       Door: 2,
// //       Hanger: 2
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet7',
// //     name: ' Cabinet 7',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet7.jpg',
// //     modelUrl: 'models/cabinets/cabinet7.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 0,
// //       Door: 1,
// //       Hanger: 1
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet8',
// //     name: ' Cabinet 8',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet8.jpg',
// //     modelUrl: 'models/cabinets/cabinet8.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 0,
// //       Door: 1,
// //       Hanger: 1
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet9',
// //     name: ' Cabinet 9',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet9.jpg',
// //     modelUrl: 'models/cabinets/cabinet9.glb',
// //     width: 1,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 5,
// //       Drawer: 0,
// //       Door: 1,
// //       Hanger: 1
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet10',
// //     name: ' Cabinet 10',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet10.jpg',
// //     modelUrl: 'models/cabinets/cabinet10.glb',
// //     width: 0.5,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 2,
// //       Drawer: 0,
// //       Door: 1,
// //       Hanger: 1
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   },
// //   {
// //     id: 'cabinet11',
// //     name: ' Cabinet 11',
// //     thumbnailSrc: '/thumbnails/cabinets/cabinet11.jpg',
// //     modelUrl: 'models/cabinets/cabinet11.glb',
// //     width: 0.5,
// //     height: 240,
// //     depth: 60,
// //     childObjInfo: {
// //       Frame: 1,
// //       Shelf: 8,
// //       Drawer: 0,
// //       Door: 1,
// //       Hanger: 1
// //     },
// //     materialInfo: {
// //       Frame: "Atlas",
// //       Handle: "Atlas",
// //       Door: "Atlas",
// //       Drawer: "Atlas",
// //       Shelf: "Atlas",
// //       Hang: "Atlas",
// //       Hinger: "Atlas"
// //     }
// //   }
// // ];

export const COUNTBYCATEGORY = {
  Egger: {
    Metal: 3,
    Plain: 3,
    Wooden: 4
  },
  Atlas: {
    Lenin: 5,
    Plain: 4,
    Wooden: 4
  },
  Kindle: {
    Concret: 6,
    Plain: 3,
    Wooden: 6
  },
  Other: {
    Glass: 1,
    Plain: 1,
    Wooden: 1
  }
}