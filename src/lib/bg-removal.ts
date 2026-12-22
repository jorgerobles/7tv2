// Client-side background removal via transformers.js + self-hosted BiRefNet_lite (MIT).
// Model files live in public/models/birefnet-lite/ (config.json, preprocessor_config.json, onnx/model_*.onnx).
// @huggingface/transformers is imported dynamically so onnxruntime-web stays out of the main bundle.

import type { BackgroundRemovalPipeline, RawImage } from '@huggingface/transformers';

let pipePromise: Promise<BackgroundRemovalPipeline> | null = null;

const getPipe = (): Promise<BackgroundRemovalPipeline> => {
  if (!pipePromise) {
    pipePromise = (async () => {
      const { env, pipeline } = await import('@huggingface/transformers');
      env.allowRemoteModels = false;
      env.allowLocalModels = true;
      env.localModelPath = `${import.meta.env.BASE_URL}models/`;
      return pipeline('background-removal', 'birefnet-lite', { dtype: 'fp16' });
    })().catch((err) => {
      pipePromise = null;
      throw err;
    });
  }
  return pipePromise;
};

// Returns a PNG blob with the background made transparent.
export async function removeBackground(src: string): Promise<Blob> {
  const { RawImage: RawImageClass } = await import('@huggingface/transformers');
  const [pipe, image] = await Promise.all([getPipe(), RawImageClass.fromURL(src)]);
  const out = (await pipe(image)) as unknown as RawImage;
  return out.toBlob('image/png');
}
