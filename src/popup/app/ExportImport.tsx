import React, { FC, useState, useRef } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material'
import { ExpandMoreIcon, DownloadIcon, UploadIcon, DeleteIcon } from '@src/shared/utils/icons'

interface ExportImportProps {
  onMessage: (message: string) => void
}

export const ExportImport: FC<ExportImportProps> = ({ onMessage }) => {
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

  const handleExport = async () => {
    setLoading(true)
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'EXPORT_DATA'
          }, (response) => {
            setLoading(false)
            if (chrome.runtime.lastError) {
              onMessage('Export failed: Extension not loaded on this page. Try refreshing the page.')
            } else if (response?.success) {
              onMessage('Data exported successfully!')
              setExportDialogOpen(false)
            } else {
              onMessage('Export failed: ' + (response?.error || 'Unknown error'))
            }
          })
        } else {
          setLoading(false)
          onMessage('No active tab found')
        }
      })
    } catch (error) {
      setLoading(false)
      onMessage('Export failed: ' + (error as Error).message)
    }
  }

  const handleImport = async (file: File) => {
    setLoading(true)
    try {
      const text = await file.text()
      const exportData = JSON.parse(text)
      
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'IMPORT_DATA',
            data: exportData
          }, (result) => {
            setLoading(false)
            if (chrome.runtime.lastError) {
              onMessage('Import failed: Extension not loaded on this page. Try refreshing the page.')
            } else if (result) {
              setImportResult(result)
              if (result.success) {
                onMessage(`Successfully imported ${result.imported} answers!`)
              } else {
                onMessage(`Import completed with errors. ${result.imported} answers imported.`)
              }
            } else {
              onMessage('Import failed: No response from content script')
            }
          })
        } else {
          setLoading(false)
          onMessage('No active tab found')
        }
      })
    } catch (error) {
      onMessage('Import failed: Invalid file format')
    } finally {
      setLoading(false)
    }
  }

  const handleClearData = async () => {
    setLoading(true)
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'CLEAR_DATA'
          }, (response) => {
            setLoading(false)
            if (chrome.runtime.lastError) {
              onMessage('Clear failed: Extension not loaded on this page. Try refreshing the page.')
            } else if (response?.success) {
              onMessage('All data cleared successfully!')
              setClearDialogOpen(false)
            } else {
              onMessage('Clear failed: ' + (response?.error || 'Unknown error'))
            }
          })
        } else {
          setLoading(false)
          onMessage('No active tab found')
        }
      })
    } catch (error) {
      onMessage('Clear failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleImport(file)
      setImportDialogOpen(false)
    }
  }

  return (
    <Box>
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6">Data Management</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Export your saved answers to transfer between devices or create backups.
            </Typography>
            
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={() => setExportDialogOpen(true)}
                size="small"
              >
                Export Data
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                onClick={() => setImportDialogOpen(true)}
                size="small"
              >
                Import Data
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
          </Stack>
        </AccordionDetails>
      </Accordion>

      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)}>
        <DialogTitle>Export Your Data</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will download a JSON file containing all your saved form answers. 
            You can use this file to import your data on another device.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleExport} 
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
        <DialogTitle>Import Your Data</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Select a JSON file exported from Job App Filler to import your saved answers.
            This will add to your existing data (duplicates will be ignored).
          </DialogContentText>
          {importResult && (
            <Box mt={2}>
              <Alert severity={importResult.success ? 'success' : 'warning'}>
                Imported {importResult.imported} answers
                {importResult.errors.length > 0 && (
                  <Box mt={1}>
                    <Typography variant="caption">
                      Errors: {importResult.errors.join(', ')}
                    </Typography>
                  </Box>
                )}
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
            This action cannot be undone. Consider exporting your data first.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleClearData}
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