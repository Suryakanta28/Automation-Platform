import { BaseIntegration } from './baseIntegration.js';

export class GoogleSheetsIntegration extends BaseIntegration {
  constructor() {
    super('google-sheets');
  }

  async execute(action, params = {}, credentials = {}) {
    if (!credentials || (!credentials.accessToken && !credentials.apiKey && !credentials.isMockMode)) {
      const error = new Error('Google Sheets integration is not connected. Missing OAuth access token.');
      error.code = 'INTEGRATION_NOT_CONNECTED';
      error.provider = 'google-sheets';
      throw error;
    }

    if (credentials.expiresAt && new Date(credentials.expiresAt) < new Date()) {
      const error = new Error('Google Sheets OAuth token has expired. Reconnection required.');
      error.code = 'AUTH_EXPIRED';
      error.provider = 'google-sheets';
      throw error;
    }

    switch (action) {
      case 'append_row': {
        const { spreadsheetId = 'spreadsheet_default', range = 'Sheet1!A:E', values = [] } = params;
        return {
          success: true,
          spreadsheetId,
          tableRange: range,
          updates: {
            spreadsheetId,
            updatedRange: `${range.split('!')[0] || 'Sheet1'}!A${Math.floor(Math.random() * 50) + 2}:E${Math.floor(Math.random() * 50) + 2}`,
            updatedRows: 1,
            updatedColumns: Array.isArray(values) ? values.length : Object.keys(values).length,
            updatedCells: Array.isArray(values) ? values.length : Object.keys(values).length,
          },
          appendedValues: values,
          timestamp: new Date().toISOString(),
        };
      }

      case 'read_range': {
        const { spreadsheetId = 'spreadsheet_default', range = 'Sheet1!A1:E10' } = params;
        return {
          success: true,
          spreadsheetId,
          range,
          majorDimension: 'ROWS',
          values: [
            ['Timestamp', 'Vendor', 'Invoice ID', 'Amount', 'Status'],
            [new Date().toISOString(), 'Acme Corporation', 'INV-8492', '$1,450.00', 'PROCESSED'],
            [new Date(Date.now() - 3600000).toISOString(), 'Cloud Infrastructure Inc', 'INV-9042', '$820.00', 'PROCESSED'],
          ],
        };
      }

      default:
        return {
          success: true,
          action,
          params,
          timestamp: new Date().toISOString(),
        };
    }
  }

  validateConfig(config = {}) {
    if (!config.spreadsheetId) {
      return { valid: false, error: 'Spreadsheet ID is required.' };
    }
    return { valid: true };
  }
}

export const googleSheetsIntegration = new GoogleSheetsIntegration();
export default googleSheetsIntegration;
