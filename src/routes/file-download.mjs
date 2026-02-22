import { Dynamo } from "../lib/dynamo.mjs"
import { S3 } from "../lib/s3.mjs"
import { join, ltrim } from "../util/string-utils.mjs"

export default async function(event, context, params, respond) {
  const { id } = params
  // This is a path relative to the sharedFolder's prefix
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
    const getUrl = await s3.createGetURL(path, expires)
    const headUrl = await s3.createHeadURL(path, expires)

    response[key] = { get: getUrl, head: headUrl }
  }

  return respond((response == {} ? 400 : 200), response)
}