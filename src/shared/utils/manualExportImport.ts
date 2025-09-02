/**
 * Manual Export/Import utilities for Job App Filler
 * These functions can be used directly in the browser console
 * when the extension popup approach doesn't work
 */

// Export function - call this in console to download your data
(window as any).jobAppFillerExport = async () => {
  try {
    const data = await chrome.storage.local.get(null)
    const exportData = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      data: data,
      metadata: {
        exportedBy: 'Job App Filler Extension - Manual Export'
      }
    }
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    })
    
    const url = URL.createObjectURL(blob)
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `job-app-filler-manual-export-${timestamp}.json`
    
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    console.log('✅ Data exported successfully!')
  } catch (error) {
    console.error('❌ Export failed:', error)
  }
}

// Import function - call this in console with your exported data
(window as any).jobAppFillerImport = async (jsonData: any) => {
  try {
    if (!jsonData || !jsonData.data) {
      throw new Error('Invalid import data format')
    }
    
    await chrome.storage.local.set(jsonData.data)
    console.log('✅ Data imported successfully!')
    console.log('🔄 Please refresh the page to see your imported data')
  } catch (error) {
    console.error('❌ Import failed:', error)
  }
}

// Clear function - call this in console to clear all data
(window as any).jobAppFillerClear = async () => {
  try {
    await chrome.storage.local.clear()
    console.log('✅ All data cleared successfully!')
    console.log('🔄 Please refresh the page')
  } catch (error) {
    console.error('❌ Clear failed:', error)
  }
}

// Instructions
console.log(`
🚀 Job App Filler Manual Export/Import Tools Loaded!

Available commands:
• jobAppFillerExport() - Download your saved data as JSON
• jobAppFillerImport(data) - Import data from exported JSON
• jobAppFillerClear() - Clear all saved data

Example usage:
1. Export: jobAppFillerExport()
2. Import: First copy your JSON data, then: jobAppFillerImport(yourJsonDataHere)
3. Clear: jobAppFillerClear()
`)