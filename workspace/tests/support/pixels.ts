import type { Locator, Page } from "@playwright/test";

// A native progress bar draws its parts in the engine's own shadow, which getComputedStyle does not reach, so a bar is read where it is painted.
export const paintedAt = async (page: Page, target: Locator, shares: number[]) => {
  const image = (await target.screenshot({ animations: "disabled" })).toString("base64");
  return page.evaluate(async ({ image, shares }) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${image}`;
    await picture.decode();
    const canvas = document.createElement("canvas");
    canvas.width = picture.width;
    canvas.height = picture.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(picture, 0, 0);
    return shares.map((share) => {
      const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(Math.round((picture.width - 1) * share), Math.floor(picture.height / 2), 1, 1).data;
      return alpha === 255 ? `rgb(${red}, ${green}, ${blue})` : `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`;
    });
  }, { image, shares });
};
