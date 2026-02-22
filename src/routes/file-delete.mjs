import { Dynamo } from "../lib/dynamo.mjs";
import { S3 } from "../lib/s3.mjs";
import { ltrim, join } from "../util/string-utils.mjs";

export default async function (event, context, params, respond) {
  const { id } = params;
  // This is path relative to the sharedFolder's prefix
  let { keys } = event.body;

  if (!Array.isArray(keys) || keys.length == 0) return respond(400, { message: "Invalid body." })

  let response = []
  const dynamo = new Dynamo()
  const s3 = new S3()

  for (const key of keys) {
    let _key = ltrim(key, '/')
    if (!_key || typeof _key != 'string' || _key.endsWith('/')) continue

    const item = await dynamo.getById(id)
    if (item == null) continue

    let path = join('/', item.prefix, _key)
    if (path == item.prefix) continue

    const result = await s3.deleteObject(path)

    if (s3.isSuccessfulResponse(result)) response.push(key)
  }

  return respond(response.length ? 200 : 400, { successfulKeys: response })
}
