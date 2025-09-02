# Export/Import Guide for Job App Filler

This guide explains how to transfer your saved form data between devices or create backups.

## Method 1: Using the Extension Popup (Recommended)

1. **Export Data:**
   - Click the Job App Filler extension icon in your browser
   - Expand the "Data Management" section
   - Click "Export Data"
   - Confirm the export - a JSON file will be downloaded

2. **Import Data:**
   - On your new device, install Job App Filler
   - Click the extension icon and expand "Data Management"
   - Click "Import Data"
   - Select your exported JSON file
   - Your saved answers will be imported

3. **Clear All Data:**
   - Use this to completely reset the extension
   - **Warning:** This permanently deletes all saved data

## Method 2: Manual Console Commands (Alternative)

If the popup method doesn't work, you can use browser console commands:

1. **Open Developer Console:**
   - Press F12 or right-click → "Inspect"
   - Go to the "Console" tab

2. **Export Data:**
   ```javascript
   jobAppFillerExport()
   ```
   This downloads your data as a JSON file.

3. **Import Data:**
   ```javascript
   // First, copy the contents of your exported JSON file
   // Then paste it as the parameter:
   jobAppFillerImport(yourExportedDataHere)
   ```

4. **Clear All Data:**
   ```javascript
   jobAppFillerClear()
   ```

## File Format

The exported JSON file contains:
- **version**: Format version for compatibility
- **timestamp**: When the export was created
- **answers**: All your saved form field answers
- **metadata**: Additional information about the export

## Tips

- **Regular Backups**: Export your data regularly to avoid losing your saved answers
- **Device Transfer**: Export from old device, import on new device
- **Multiple Profiles**: You can maintain separate export files for different job search scenarios
- **File Safety**: Keep your export files secure as they contain your personal information

## Troubleshooting

- **Export/Import not working**: Make sure you're on a supported job site (Workday, Greenhouse, etc.)
- **File format errors**: Ensure you're importing a valid Job App Filler export file
- **Missing data after import**: Check the import results for any error messages
- **Console method**: If popup doesn't work, use the manual console commands as a fallback

## Data Structure

Your answers are organized by:
- **Page**: The job application page name
- **Section**: Form section (e.g., "Personal Information")
- **Field Type**: Type of input (TextInput, Dropdown, etc.)
- **Field Name**: The label of the form field
- **Answer**: Your saved response

This hierarchical structure ensures answers are matched correctly across different job sites.