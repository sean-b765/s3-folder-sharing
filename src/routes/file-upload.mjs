import { Dynamo } from "../lib/dynamo.mjs"
import { S3 } from "../lib/s3.mjs"
import { join, ltrim } from "../util/string-utils.mjs"

export default async function(event, context, params, respond) {
  const { id } = params
  // These are paths relative to the sharedFolder's prefix
  let { keys } = event.body

  if (!Array.isArray(keys) || keys.length == 0) return respond(400, { message: "Invalid body." })

  let response = {}
  const dynamo = new Dynamo()
  const s3 = new S3()

  const item = await dynamo.getById(id)
  if (item == null) return respond(404, { message: "Not found." })

  for (const key of keys) {
    let _key = ltrim(key, '/')
    if (!_key || typeof _key != 'string' || _key.endsWith('/')) continue

    let path = join('/', item.prefix, _key)
    if (path == item.prefix) continue

    const expires = 3600
    const url = await s3.createPutURL(path, expires)

    response[key] = { put: url }
  }

  return respond(response != {} ? 201 : 204, response)
}