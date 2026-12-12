import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()], resolve: { alias: { '@openfolio/schema': '/packages/schema/src/index.ts', '@openfolio/themes': '/packages/themes/src/index.ts', '@openfolio/blocks': '/packages/blocks/src/index.ts', '@openfolio/typography': '/packages/typography/src/index.ts', '@openfolio/motion-fx': '/packages/motion-fx/src/index.ts', '@openfolio/importers': '/packages/importers/src/index.ts', '@openfolio/exporters': '/packages/exporters/src/index.ts' } } });
