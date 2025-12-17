import fs from 'fs';
import path from 'path';

const baseAppDir = path.join(__dirname, '../../');

// Helper to save updated data
export const saveToFile = (filePath: string, data: object) => {
  try {
    const fullPath = path.join(baseAppDir, filePath); // Use __dirname for consistent path resolution
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error saving data to file ${filePath}`, error);
  }
};

// Helper to load data from a file
export const loadFromFile = (filePath: string) => {
  try {
    const fullPath = path.join(baseAppDir, filePath); // Use __dirname for consistent path resolution
    const data = fs.readFileSync(fullPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error loading data from file ${filePath}`, error);
    return null; // Return null or empty data if something goes wrong
  }
};
