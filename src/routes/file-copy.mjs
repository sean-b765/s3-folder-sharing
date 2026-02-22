import { Dynamo } from "../lib/dynamo.mjs"
import { S3 } from "../lib/s3.mjs"
import { append, join, ltrim, trim } from "../util/string-utils.mjs"

export default async function(event, context, params, respond) {
  const { id } = params
  // These are paths relative to the sharedFolder's prefix
  let { keys, newPrefix, deleteOriginal } = event.body
  newPrefix = trim(newPrefix, '/')

  if (!Array.isArray(keys) || keys.length == 0 || typeof newPrefix != 'string' || typeof deleteOriginal != 'boolean') return respond(400, { message: "Invalid body." })

  let response = {}
  const dynamo = new Dynamo()
  const s3 = new S3()

  const item = await dynamo.getById(id)
  if (item == null) return respond(404, { message: "Not found." })

  for (const key of keys) {
    let _key = ltrim(key, '/')
    if (!_key || typeof _key != 'string' || _key.endsWith('/')) continue
    
    const fileName = key.split('/').at(-1)
    let originalPath = join('/', item.prefix, _key)
    if (originalPath == item.prefix) continue

    let newKey = join('/', item.prefix, newPrefix, fileName)

    if (newKey == originalPath) {
      response[key] = { success: false, message: "Same path provided." }
      continue
    }

    try {
      // do copy
      const result = await s3.copyObject(originalPath, newKey, deleteOriginal)

      if (!s3.isSuccessfulResponse(result)) continue

      // delete if required
      let deleteResponse = {}
      if (deleteOriginal) {
        const deleteResult = await s3.deleteObject(originalPath)
        deleteResponse.deleteSuccess = s3.isSuccessfulResponse(deleteResult)
      }

      response[key] = { success: true, newKey: newKey.replace(item.prefix, ''), ...deleteResponse }
    } catch (e) {
      response[key] = { success: false, message: e.message }
    }
  }

  return respond(response != {} ? 200 : 204, response)
}