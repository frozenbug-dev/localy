# File Storage

## Technology Stack

File storage is handled by:

- **[Flystorage](https://flystorage.dev/)** (`@flystorage/file-storage`) — adapter-based file storage abstraction
- **Adapters**: `@flystorage/local-fs` (local disk), `@flystorage/aws-s3` (AWS S3 / S3-compatible)

Flystorage normalizes file operations across storage backends. You write the same code whether files live on a local disk or in S3 — the adapter handles the differences. It also **auto-creates parent directories** when writing files, so you never need to call `createDirectory` before writing.

## Setup

The storage client is a singleton in `server/src/lib/storage.ts`. It selects the adapter based on `ENV.STORAGE.PROVIDER`.

Import the singleton wherever you need to read or write files:

```ts
import {storage} from '../lib/storage'
```

## Writing Files

Use `storage.write()` to create or overwrite a file. It accepts a `string`, `Buffer`/`Uint8Array`, or `Readable` stream:

```ts
import {storage} from '../lib/storage'

// Write a string
await storage.write('avatars/user-123.png', imageBuffer)

// Write a readable stream
await storage.write('exports/report.csv', fs.createReadStream(tempPath))
```

### Directory Auto-Creation

Flystorage **automatically creates parent directories** when writing a file. You do not need to call `createDirectory` beforehand:

```ts
// The 'avatars/org-456/' directory is created automatically
await storage.write('avatars/org-456/user-123.png', buffer)
```

## Reading Files

Read files as streams, strings, or buffers:

```ts
// As a readable stream
const stream = await storage.read('avatars/user-123.png')

// As a string
const content = await storage.readToString('config.json')

// As a buffer
const buffer = await storage.readToBuffer('avatars/user-123.png')
```

## Deleting Files

`deleteFile` removes a file. It does not throw if the file doesn't exist:

```ts
await storage.deleteFile('avatars/user-123.png')
```

## Directories

### Delete a Directory

`deleteDirectory` recursively removes a directory and all its contents:

```ts
await storage.deleteDirectory('avatars/user-123')
```

### List Contents

List files and subdirectories with `list`. Set `deep: true` for recursive listing:

```ts
const listing = storage.list('avatars', {deep: true})

for await (const entry of listing) {
  if (entry.isFile) {
    console.log('file:', entry.path)
  }
  if (entry.isDirectory) {
    console.log('dir:', entry.path)
  }
}
```

To collect entries as an array:

```ts
const entries = await storage.list('avatars', {deep: false}).toArray()
```

## File Info

Get metadata about a file with `stat` or `statFile`:

```ts
const info = await storage.statFile('avatars/user-123.png')
// info.path, info.type ('file' | 'directory'), info.size
```

## Moving & Copying

```ts
await storage.moveFile('tmp/upload.png', 'avatars/user-123.png')
await storage.copyFile('avatars/user-123.png', 'avatars/user-123-backup.png')
```

## Public & Temporary URLs

Resolve public URLs (S3 only — local adapter throws):

```ts
const url = await storage.publicUrl('avatars/user-123.png')
```

Generate temporary signed URLs:

```ts
const expiresAt = Date.now() + 60 * 60 * 1000 // 1 hour
const url = await storage.temporaryUrl('avatars/user-123.png', expiresAt)
```
