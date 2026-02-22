import Router from './util/router.mjs'
import { buildResponse } from './util/helpers.mjs'

import folderContents from './routes/folder-contents.mjs'
import fileUpload from './routes/file-upload.mjs'
import fileDownload from './routes/file-download.mjs'
import fileDelete from './routes/file-delete.mjs'
import createFolder from './routes/create-folder.mjs'
import fileCopy from './routes/file-copy.mjs'
import deleteFolder from './routes/delete-folder.mjs'
import access from './routes/access.mjs'
import listByEntityGroups from './routes/list-by-entity-groups.mjs'

export const handler = async function (event, context, callback) {
    context.callbackWaitsForEmptyEventLoop = false
    const router = new Router(event, context, callback)

    await router.route('POST', '/sharedFolders/entityGroups', listByEntityGroups)
    await router.route('GET', '/sharedFolders/access/:id', access)
    await router.route('GET', '/sharedFolders/contents/:id', folderContents)
    await router.route('POST', '/sharedFolders/folder/:id', createFolder)
    await router.route('POST', '/sharedFolders/upload/:id', fileUpload)
    await router.route('POST', '/sharedFolders/download/:id', fileDownload)
    await router.route('POST', '/sharedFolders/copy/:id', fileCopy)
    await router.route('DELETE', '/sharedFolders/delete/:id', fileDelete)
    await router.route('DELETE', '/sharedFolders/deleteFolder/:id', deleteFolder)
    
    callback(null, buildResponse(404, { message: "Not found." }))
}