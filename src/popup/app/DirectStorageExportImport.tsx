import React, { FC, useState, useRef } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material'
import { DownloadIcon, UploadIcon, DeleteIcon } from '@src/shared/utils/icons'

interface DirectStorageExportImportProps {
  onMessage: (message: string) => void
}

export const DirectStorageExportImport: FC<DirectStorageExportImportProps> = ({ onMessage }) => {
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [importResult, setImportResult] = useState<{
    success: boolean
    imported: number
    errors: string[]
  } | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDirectExport = async () => {
    setLoading(true)
    try {
      // Get all data from Chrome storage
      const data = await chrome.storage.local.get(null)
      
      const exportData = {
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        data: data,
        metadata: {
          exportedBy: 'Job App Filler Extension - Direct Export'
        }
      }
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      })
      
      const url = URL.createObjectURL(blob)
      const timestamp = new Date().toISOString().split('T')[0]
      const filename = `job-app-filler-direct-export-${timestamp}.json`
      
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      onMessage('Data exported successfully!')
      setExportDialogOpen(false)
    } catch (error) {
      onMessage('Export failed: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleDirectImport = async (file: File) => {
    setLoading(true)
    try {
      const text = await file.text()
      const exportData = JSON.parse(text)
      
      if (!exportData || !exportData.data) {
        throw new Error('Invalid import data format')
      }
      
      // Import data directly to Chrome storage
      await chrome.storage.local.set(exportData.data)
      
      const result = {
        success: true,
        imported: Object.keys(exportData.data).length,
        errors: []
      }
      
      setImportResult(result)
      onMessage(`Successfully imported data! Please refresh any job application pages.`)
    } catch (error) {
      const result = {
        success: false,
        imported: 0,
        errors: [(error as Error).message]
      }
      setImportResult(result)
      onMessage('Import failed: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleDirectClear = async () => {
    setLoading(true)
    try {
      await chrome.storage.local.clear()
      onMessage('All data cleared successfully! Please refresh any job application pages.')
      setClearDialogOpen(false)
    } catch (error) {
      onMessage('Clear failed: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleDirectImport(file)
      setImportDialogOpen(false)
    }
  }

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Direct storage method - works on any page:
      </Typography>
      
      <Stack direction="row" spacing={1}>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => setExportDialogOpen(true)}
          size="small"
        >
          Direct Export
        </Button>
        
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          onClick={() => setImportDialogOpen(true)}
          size="small"
        >
          Direct Import
        </Button>
        
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setClearDialogOpen(true)}
          size="small"
        >
          Clear All
        </Button>
      </Stack>

      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)}>
        <DialogTitle>Direct Export</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will download all your extension data as a JSON file. 
            This method works on any page and doesn't require being on a job site.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleDirectExport} 
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <DownloadIcon />}
          >
            {loading ? 'Exporting...' : 'Export'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)}>
        <DialogTitle>Direct Import</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Select a JSON file exported from Job App Filler to restore your data.
            This will replace all existing data.
          </DialogContentText>
          {importResult && (
            <Box mt={2}>
              <Alert severity={importResult.success ? 'success' : 'error'}>
                {importResult.success 
                  ? `Successfully imported data` 
                  : `Import failed: ${importResult.errors.join(', ')}`
                }
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={() => fileInputRef.current?.click()}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <UploadIcon />}
          >
            {loading ? 'Importing...' : 'Select File'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Clear Data Dialog */}
      <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <DialogTitle>Clear All Data</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete all your saved form answers. 
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleDirectClear}
            color="error"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {loading ? 'Clearing...' : 'Clear All Data'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept=".json"
        style={{ display: 'none' }}
      />
    </Box>
  )
}