import { useState, useEffect, useCallback, useRef } from "react";

let modelosCarregando;

const MODEL_URL = (
  import.meta.env.VITE_FACE_MODEL_URL || `${import.meta.env.BASE_URL}models`
).replace(/\/$/, "");

async function carregarModelos() {
  if (!modelosCarregando) {
    modelosCarregando = import("face-api.js")
      .then(async (faceapi) => {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.isLoaded
            ? Promise.resolve()
            : faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.isLoaded
            ? Promise.resolve()
            : faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.isLoaded
            ? Promise.resolve()
            : faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        return faceapi;
      })
      .catch((error) => {
        modelosCarregando = null;
        throw error;
      });
  }

  return modelosCarregando;
}

export const useFaceApi = () => {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const faceApiRef = useRef(null);

  useEffect(() => {
    let active = true;

    const loadModels = async () => {
      try {
        const faceapi = await carregarModelos();
        if (active) {
          faceApiRef.current = faceapi;
          setModelsLoaded(true);
        }
      } catch (error) {
        console.error("Erro ao carregar modelos do face-api:", {
          modeloUrl: MODEL_URL,
          mensagem: error?.message,
          erro: error,
        });
        if (active) {
          setLoadingError(
            "Os modelos de biometria facial estão indisponíveis. Verifique sua conexão e tente novamente.",
          );
        }
      }
    };

    loadModels();

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const retryLoading = useCallback(() => {
    setModelsLoaded(false);
    setLoadingError(null);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  const detectFace = useCallback(
    async (videoElement) => {
      const faceapi = faceApiRef.current;
      if (!modelsLoaded || !faceapi || !videoElement) return null;

      return await faceapi
        .detectSingleFace(
          videoElement,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 320,
            scoreThreshold: 0.5,
          }),
        )
        .withFaceLandmarks()
        .withFaceDescriptor();
    },
    [modelsLoaded],
  );

  return { modelsLoaded, loadingError, detectFace, retryLoading };
};
