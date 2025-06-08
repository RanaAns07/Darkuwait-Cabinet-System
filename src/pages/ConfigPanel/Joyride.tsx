import { useState } from "react";
import { letters } from "../../config/letters";
import { useIndexStore } from "../../store/indexSlice";
import Joyride from "react-joyride";
import "./LanguageSelection.css";
const Tour = ({ isSelectedLan, setIsSelectedLan }: any) => {
  const [runTour, setRunTour] = useState(true);
  const setSelectedLan = useIndexStore((select) => select.setSelectedLan);
  const selectedLan = useIndexStore((select) => select.selectedLan);
  function hadleClickLanBtn(arg0: string): void {
    setSelectedLan(arg0);
    setIsSelectedLan(true)
  }
  const steps: any = [
    {
      target: 'Canvas',
      placement: 'center',
      title: 'DAR design',
      content: 'Welcome to DAR Design platform!',
      disableBeacon: true,
      status: 'warning'
    },
    {
      target: '.keybind',
      placement: 'left',
      title: 'CABINETS DESIGNS',
      content: 'This is the where you can drag and drop the cabinets model.',
      disableBeacon: true,
    },
    {
      target: '.roomSizeBtn',
      placement: 'top',
      title: 'ROOM SIZE ADJUSTMENT BUTTON',
      content: 'You can adjust room size (width, length, height) in here.',
      disableBeacon: true,
    },
    {
      target: '.icon-sidebar',
      placement: 'right',
      title: 'LEFT SIDEBAR PART',
      content: 'You can adjust cabient measurement (width, length, height) in here.',
      disableBeacon: true,
    },
    {
      target: '.icon-sidebar',
      placement: 'right',
      title: 'COLORS & MATERIALS',
      content: 'Choose your color and materials. Browse through different categories and see how each selection affects the total price.',
      disableBeacon: true,
    },
    {
      target: '.overlay2',
      placement: 'right',
      title: 'TOTAL PRICE SHOW PART',
      content: 'You can see the total price that can be changed based on your preferences of the selected material and measurement of the cabinet itself',
      disableBeacon: true,
    },
    {
      target: '.payBtn',
      placement: 'right',
      title: 'PAYMENT BUTTON',
      content: 'You can pay by clicking on this button and an electronic bill will be sent to you.',
      disableBeacon: true,
    },
    // {
    //   target: '.priceDetail',
    //   placement: 'right',
    //   title: 'DETAILED PRICE SHOW TOOGLE',
    //   content: 'You can see the total price that be changed by your operation on the work space real',
    //   disableBeacon: true,
    // },
  ];
  const stepsArabic: any = [
    {
      target: 'Canvas',
      placement: 'center',
      title: 'منصة تصميم دار',
      content: 'مرحبا بكم في نظام دار لتصميم الكبتات!',
      disableBeacon: true,
      status: 'warning'
    },
    {
      target: '.keybind',
      placement: 'left',
      title: 'تصاميم الكبتات',
      content: 'هنا يمكنك ادخال نموذج الكبتات',
      disableBeacon: true,
    },
    {
      target: '.roomSizeBtn',
      placement: 'top',
      title: 'تعديل حجم الغرفة',
      content: 'يمكنك ضبط حجم الغرفة (العرض، الطول، الارتفاع) هنا',
      disableBeacon: true,
    },
    {
      target: '.icon-sidebar',
      placement: 'right',
      title: 'تعديل حجم الكبت',
      content: 'يمكنك ضبط قياس الكبت (العرض، الطول، الارتفاع) هنا.',
      disableBeacon: true,
    },
    {
      target: '.icon-sidebar',
      placement: 'right',
      title: 'الألوان والمواد',
      content: 'اختر الألوان والمواد المفضلة لديك. تصفح الفئات المختلفة وشاهد كيف يؤثر كل اختيار على السعر الإجمالي.',
      disableBeacon: true,
    },
    {
      target: '.overlay2',
      placement: 'right',
      title: 'السعر الإجمالي يظهر هنا',
      content: 'يمكنك رؤية السعر الإجمالي الذي يمكن تغييره بناءً على تفضيلاتك للمادة المحددة وقياس الكبت نفسها',
      disableBeacon: true,
    },
    {
      target: '.payBtn',
      placement: 'right',
      title: 'زر الدفع',
      content: 'يمكنك الدفع بالضغط على هذا الزر وسيتم إرسال فاتورة إلكترونية إليك.',
      disableBeacon: true,
    },
  ];
  return (
    isSelectedLan && (
      <Joyride
        steps={selectedLan === "English" ? steps : stepsArabic}
        locale={{
          nextLabelWithProgress: letters[selectedLan].Next,
          back: letters[selectedLan].Back,
          skip: letters[selectedLan].Skip,
          last: letters[selectedLan].Last
        }}
        run={runTour}
        showProgress={true}
        disableOverlayClose
        continuous
        showSkipButton
        disableScrollParentFix
        spotlightClicks={false}
        styles={{
          tooltip: {
            zIndex: 150,
            backgroundColor: "rgba(255, 255, 255, 0.5)",
          },
          options: {
            zIndex: 120,
            arrowColor: "rgba(255, 255, 255, 0.5)",
            backgroundColor: "#5caeab",
            overlayColor: "rgba(92, 174, 171, .3)",
            primaryColor: "#5caeab",
            textColor: "#333",
          },
          buttonBack: {
            color: "#333",
          },
          spotlight: {
            borderRadius: "20px",
            padding: "10px",
            zIndex: 800,
            fontSize: "1.2em",
          },
        }}
        callback={(data: any) => {
          const { status, index, action, type } = data;

          // Sidebar bei Start der Tour einblenden
          if (index === 0 && (action === 'next' || type === 'tour:start')) {
            const iconSidebar = document.querySelector('.icon-sidebar');
            if (iconSidebar) {
              iconSidebar.classList.add('visible');
            }
          }

          // Size button hervorheben
          if (index === 3) {
            const sizeButton = document.querySelector('.icon-sidebar .size-button');
            if (sizeButton) {
              sizeButton.classList.add('tour-active');
            }
          } else {
            const sizeButton = document.querySelector('.icon-sidebar .size-button');
            if (sizeButton) {
              sizeButton.classList.remove('tour-active');
            }
          }

          // Color button hervorheben
          if (index === 4) {
            const colorButton = document.querySelector('.icon-sidebar .color-button');
            if (colorButton) {
              colorButton.classList.add('tour-active');
            }
          } else {
            const colorButton = document.querySelector('.icon-sidebar .color-button');
            if (colorButton) {
              colorButton.classList.remove('tour-active');
            }
          }

          if (status === 'finished' || status === 'skipped') {
            setRunTour(false);
            // Cleanup
            const iconSidebar = document.querySelector('.icon-sidebar');
            const sizeButton = document.querySelector('.icon-sidebar .size-button');
            const colorButton = document.querySelector('.icon-sidebar .color-button');

            if (iconSidebar) {
              iconSidebar.classList.remove('visible');
            }
            if (sizeButton) {
              sizeButton.classList.remove('tour-active');
            }
            if (colorButton) {
              colorButton.classList.remove('tour-active');
            }
          }
        }}
      />
    )
  )
};

export default Tour;
