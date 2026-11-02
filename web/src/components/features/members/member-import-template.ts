import {writeXlsx} from 'hucre/xlsx'

const TEMPLATE_FILE_NAME = 'members-template.xlsx'
const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** Builds the member import spreadsheet in the browser and hands it to the user as a download. */
export async function downloadMemberImportTemplate() {
  const buffer = await writeXlsx({
    sheets: [
      {
        name: 'Members',
        rows: [
          ['Full Name', 'Email'],
          ['Jane Doe', 'jane@example.com'],
        ],
      },
    ],
  })

  downloadBlob(new Blob([buffer.slice()], {type: XLSX_MIME_TYPE}), TEMPLATE_FILE_NAME)
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
