#!/usr/bin/env node

/**
 * CI Script: Check for banned brand terms
 * Fails build if external brand references are found
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Banned terms that should not appear in code
const BANNED_TERMS = [
  'whatsapp', 'tiktok', 'instagram', 'facebook', 'twitter',
  'youtube', 'linkedin', 'snapchat', 'telegram', 'discord',
  'slack', 'shopify', 'amazon', 'alibaba', 'ebay', 'etsy'
];

// File patterns to check
const FILE_PATTERNS = [
  /\.(ts|tsx|js|jsx)$/,
  /\.(html|md)$/,
  /\.(json|yaml|yml)$/
];

// Directories to exclude
const EXCLUDED_DIRS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  'coverage'
];

function shouldCheckFile(filePath) {
  // Skip excluded directories
  if (EXCLUDED_DIRS.some(dir => filePath.includes(`/${dir}/`) || filePath.includes(`\\${dir}\\`))) {
    return false;
  }
  
  // Check if file matches patterns
  return FILE_PATTERNS.some(pattern => pattern.test(filePath));
}

function checkFileContent(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8').toLowerCase();
    const violations = [];
    
    BANNED_TERMS.forEach(term => {
      if (content.includes(term)) {
        violations.push(term);
      }
    });
    
    return violations;
  } catch (error) {
    console.warn(`Warning: Could not read file ${filePath}: ${error.message}`);
    return [];
  }
}

function scanDirectory(dirPath) {
  const violations = [];
  
  try {
    const items = fs.readdirSync(dirPath);
    
    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        violations.push(...scanDirectory(fullPath));
      } else if (stat.isFile() && shouldCheckFile(fullPath)) {
        const fileViolations = checkFileContent(fullPath);
        if (fileViolations.length > 0) {
          violations.push({
            file: fullPath,
            terms: fileViolations
          });
        }
      }
    }
  } catch (error) {
    console.warn(`Warning: Could not scan directory ${dirPath}: ${error.message}`);
  }
  
  return violations;
}

function main() {
  console.log('🔍 Checking for banned brand terms...');
  
  const projectRoot = process.cwd();
  const violations = scanDirectory(projectRoot);
  
  if (violations.length === 0) {
    console.log('✅ No banned terms found. Build can proceed.');
    process.exit(0);
  }
  
  console.error('❌ BANNED TERMS DETECTED:');
  console.error('');
  
  violations.forEach(violation => {
    console.error(`File: ${violation.file}`);
    console.error(`Terms: ${violation.terms.join(', ')}`);
    console.error('');
  });
  
  console.error('🚫 Build FAILED due to banned brand references.');
  console.error('Please use Empawa terminology from client/src/constants/naming.ts');
  console.error('See LEGAL.md for approved terms and legal requirements.');
  
  process.exit(1);
}

// Run main function
main();