/**
 * Branding configuration loader for HTML reports.
 * Implements RPT-04: Support branding via config file.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { BrandingConfig } from '../types/config.js';

export const CONFIG_FILES = [
  '.website-analyser.json',
  'website-analyser.config.json',
];

export async function loadBrandingConfig(
  cwd: string = process.cwd()
): Promise<BrandingConfig> {
  for (const filename of CONFIG_FILES) {
    try {
      const filePath = join(cwd, filename);
      const content = await readFile(filePath, 'utf-8');
      const config = JSON.parse(content) as BrandingConfig;

      // Validate color format if provided
      if (config.primaryColor && !isValidHexColor(config.primaryColor)) {
        console.warn(`Invalid primaryColor format: ${config.primaryColor}. Expected hex color.`);
        delete config.primaryColor;
      }
      if (config.secondaryColor && !isValidHexColor(config.secondaryColor)) {
        console.warn(`Invalid secondaryColor format: ${config.secondaryColor}. Expected hex color.`);
        delete config.secondaryColor;
      }

      return config;
    } catch {
      continue;
    }
  }

  return {};
}

function isValidHexColor(color: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color);
}
