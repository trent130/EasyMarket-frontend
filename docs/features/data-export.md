# Data Export

This document describes the data export functionality in our Next.js frontend application, which integrates with our Django backend for data export operations.

## Features

- Export user data in various formats (JSON, CSV)
- Download activity history
- Export order history
- Download account settings
- Export connected services data

## Implementation

### Data Export API Integration

```typescript
// Data export service
export const dataExportApi = {
  // Export operations
  async requestDataExport(format: 'json' | 'csv'): Promise<{ taskId: string }>,
  async getExportStatus(taskId: string): Promise<ExportStatus>,
  async downloadExport(taskId: string): Promise<Blob>,

  // Specific exports
  async exportActivityHistory(params: ExportParams): Promise<Blob>,
  async exportOrders(params: ExportParams): Promise<Blob>,
  async exportAccountSettings(): Promise<Blob>,
  async exportConnectedServices(): Promise<Blob>
};
```

### Types

```typescript
interface ExportStatus {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  downloadUrl?: string;
  expiresAt?: string;
}

interface ExportParams {
  startDate?: string;
  endDate?: string;
  format: 'json' | 'csv';
  includeMetadata?: boolean;
}
```

## Components

### Data Export Component
```typescript
const DataExport = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<ExportStatus | null>(null);

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      setLoading(true);
      const { taskId } = await dataExportApi.requestDataExport(format);
      setTaskId(taskId);
      pollExportStatus(taskId);
    } catch (error) {
      setError('Failed to start export');
    } finally {
      setLoading(false);
    }
  };

  const pollExportStatus = async (taskId: string) => {
    try {
      const status = await dataExportApi.getExportStatus(taskId);
      setStatus(status);

      if (status.status === 'processing' || status.status === 'pending') {
        setTimeout(() => pollExportStatus(taskId), 2000);
      }
    } catch (error) {
      setError('Failed to get export status');
    }
  };

  const handleDownload = async () => {
    if (!taskId) return;

    try {
      const blob = await dataExportApi.downloadExport(taskId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `data-export-${new Date().toISOString()}.${status?.format || 'json'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      setError('Failed to download export');
    }
  };

  return (
    <div>
      <h2>Export Your Data</h2>
      
      <div className="export-options">
        <button 
          onClick={() => handleExport('json')}
          disabled={loading}
        >
          Export as JSON
        </button>
        <button 
          onClick={() => handleExport('csv')}
          disabled={loading}
        >
          Export as CSV
        </button>
      </div>

      {status && (
        <div className="export-status">
          <p>Status: {status.status}</p>
          {status.progress < 100 && (
            <progress value={status.progress} max="100" />
          )}
          {status.status === 'completed' && (
            <button onClick={handleDownload}>
              Download Export
            </button>
          )}
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
};
```

## API Endpoints

### Data Export
- POST /api/export/request - Request new data export
- GET /api/export/status/{taskId} - Get export status
- GET /api/export/download/{taskId} - Download export file

### Specific Exports
- GET /api/export/activity - Export activity history
- GET /api/export/orders - Export order history
- GET /api/export/settings - Export account settings
- GET /api/export/services - Export connected services data

## Error Handling

### Common Error Cases
- Export request validation errors
- Task not found
- Export processing errors
- Download errors
- File format errors

### Error Response Format
```typescript
interface ExportError {
  code: string;
  message: string;
  details?: {
    taskId?: string;
    reason?: string;
  };
}
```

## Security Considerations

1. All exports require user authentication
2. Export files are temporary and expire after 24 hours
3. Rate limiting applies to export requests
4. Large exports are processed asynchronously
5. Sensitive data is properly sanitized before export

## Configuration

### Environment Variables
```
NEXT_PUBLIC_MAX_EXPORT_SIZE=104857600
NEXT_PUBLIC_EXPORT_FORMATS=json,csv
NEXT_PUBLIC_EXPORT_EXPIRY_HOURS=24
```

## Notes

1. All data exports are processed by the Django backend
2. Frontend handles progress tracking and file downloads
3. Exports are generated asynchronously for large datasets
4. Files are stored temporarily in secure cloud storage
5. Export format validation is handled server-side

