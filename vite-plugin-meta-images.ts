import { Plugin } from 'vite';

export function metaImagesPlugin(): Plugin {
  return {
    name: 'vite-plugin-meta-images',
    apply: 'build',
  };
}
