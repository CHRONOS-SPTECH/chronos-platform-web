const ALVO_MASCARA = {
  centroX: 0.5,
  centroY: 0.45,
  proporcaoMinimaLargura: 0.18,
  proporcaoMaximaLargura: 0.55,
};

export function isFaceAligned(box, videoWidth, videoHeight) {
  return analyzeFaceAlignment(box, videoWidth, videoHeight).aligned;
}

export function analyzeFaceAlignment(box, videoWidth, videoHeight) {
  if (!box || !videoWidth || !videoHeight || box.width <= 0) {
    return { aligned: false, distance: "invalid" };
  }
  const centerX = (box.x + box.width / 2) / videoWidth;
  const centerY = (box.y + box.height / 2) / videoHeight;
  const widthRatio = box.width / videoWidth;
  const centralizado =
    Math.abs(centerX - ALVO_MASCARA.centroX) < 0.16 &&
    Math.abs(centerY - ALVO_MASCARA.centroY) < 0.16;
  const distance = widthRatio < ALVO_MASCARA.proporcaoMinimaLargura
    ? "near"
    : widthRatio > ALVO_MASCARA.proporcaoMaximaLargura
      ? "far"
      : "ideal";
  return {
    aligned: centralizado && distance === "ideal",
    centered: centralizado,
    distance,
  };
}
