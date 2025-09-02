import { DataStore } from './DataStore'

export interface ExportData {
  version: string
  timestamp: string
  answers: any[]
  metadata: {
    totalAnswers: number
    exportedBy: string
  }
}

export class DataExportImport {
  private dataStore: DataStore

  constructor(dataStore: DataStore) {
    this.dataStore = dataStore
  }

  /**
   * Export all saved answers to a JSON object
   */
  async exportData(): Promise<ExportData> {
    if (!this.dataStore.loaded) {
      await this.dataStore.load()
    }

    const allAnswers = this.dataStore.getAll()
    
    return {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      answers: allAnswers,
      metadata: {
        totalAnswers: allAnswers.length,
        exportedBy: 'Job App Filler Extension'
      }
    }
  }

  /**
   * Import answers from exported data
   */
  async importData(exportData: ExportData): Promise<{ success: boolean; imported: number; errors: string[] }> {
    if (!this.dataStore.loaded) {
      await this.dataStore.load()
    }

    const errors: string[] = []
    let imported = 0

    try {
      // Validate export data structure
      if (!exportData.answers || !Array.isArray(exportData.answers)) {
        throw new Error('Invalid export data format')
      }

      // Import each answer
      for (const answer of exportData.answers) {
        try {
          // Remove the ID to let DataStore assign a new one
          const { id, ...answerWithoutId } = answer
          this.dataStore.add(answerWithoutId)
          imported++
        } catch (error) {
          errors.push(`Failed to import answer: ${error.message}`)
        }
      }

      return {
        success: errors.length === 0,
        imported,
        errors
      }
    } catch (error) {
      return {
        success: false,
        imported: 0,
        errors: [error.message]
      }
    }
  }

  /**
   * Download export data as JSON file
   */
  async downloadExport(): Promise<void> {
    const exportData = await this.exportData()
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    })
    
    const url = URL.createObjectURL(blob)
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `job-app-filler-data-${timestamp}.json`
    
    // Create download link
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  /**
   * Clear all existing data (use with caution)
   */
  async clearAllData(): Promise<void> {
    if (!this.dataStore.loaded) {
      await this.dataStore.load()
    }

    const allAnswers = this.dataStore.getAll()
    for (const answer of allAnswers) {
      this.dataStore.delete(answer.id)
    }
  }
}