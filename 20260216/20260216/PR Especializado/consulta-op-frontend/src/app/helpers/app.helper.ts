export function settingAppElements(
  element: Element | null,
  element2: Element | null,
  element3: Element | null,
  backgrounds: string[],
  conta_paso: number
) {
  if (element) {
    backgrounds.forEach((bg, index) => {
      element.classList.toggle(bg, index + 1 === conta_paso);
    });
  }

  if (element2) {
    backgrounds.forEach((bg, index) => {
      element2.classList.toggle(bg, index + 1 === conta_paso);
    });
  }

  if (element3) {
    backgrounds.forEach((bg, index) => {
      element3.classList.toggle(bg, index + 1 === conta_paso);
    });
  }
}
