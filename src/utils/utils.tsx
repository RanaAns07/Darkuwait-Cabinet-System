// import * as fs from 'fs';
// import * as path from 'path';

// function getFileNamesInDirectory(directoryPath: string): string[] {
//   try {
//     // Read all files in the directory
//     const files: string[] = fs.readdirSync(directoryPath);
    
//     return files;
//   } catch (error) {
//     console.error('Error reading directory:', error);
//     return [];
//   }
// }

// // Alternative method with file filtering
// function getSpecificFileNames(
//   directoryPath: string, 
//   fileExtension?: string
// ): string[] {
//   try {
//     // Read all files in the directory
//     const allFiles: string[] = fs.readdirSync(directoryPath);
    
//     // Optional: Filter files by extension
//     const filteredFiles = fileExtension 
//       ? allFiles.filter(file => path.extname(file) === fileExtension)
//       : allFiles;
    
//     return filteredFiles;
//   } catch (error) {
//     console.error('Error reading directory:', error);
//     return [];
//   }
// }

// // Example usage
// const folderPath = './your/folder/path';
// const fileNames = getFileNamesInDirectory(folderPath);
// console.log('All Files:', fileNames);

// // Get only specific file types (e.g., .txt files)
// const txtFiles = getSpecificFileNames(folderPath, '.txt');
// console.log('TXT Files:', txtFiles);