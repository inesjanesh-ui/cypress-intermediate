"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadFromFile = exports.saveToFile = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const baseAppDir = path_1.default.join(__dirname, '../../');
// Helper to save updated data
const saveToFile = (filePath, data) => {
    try {
        const fullPath = path_1.default.join(baseAppDir, filePath); // Use __dirname for consistent path resolution
        fs_1.default.writeFileSync(fullPath, JSON.stringify(data, null, 2));
    }
    catch (error) {
        console.error(`Error saving data to file ${filePath}`, error);
    }
};
exports.saveToFile = saveToFile;
// Helper to load data from a file
const loadFromFile = (filePath) => {
    try {
        const fullPath = path_1.default.join(baseAppDir, filePath); // Use __dirname for consistent path resolution
        const data = fs_1.default.readFileSync(fullPath, 'utf8');
        return JSON.parse(data);
    }
    catch (error) {
        console.error(`Error loading data from file ${filePath}`, error);
        return null; // Return null or empty data if something goes wrong
    }
};
exports.loadFromFile = loadFromFile;
