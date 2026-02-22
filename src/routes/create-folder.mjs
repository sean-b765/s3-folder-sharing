import { Dynamo } from "../lib/dynamo.mjs"
import { S3 } from "../lib/s3.mjs"
import { append, join, trim } from "../util/string-utils.mjs"

export default async function(event, context, params, respond) {
    const { id } = params
    // These are paths relative to the sharedFolder's prefix
    let { key } = event.body
    key = trim(key, '/')
    if (typeof key != 'string') return respond(400, { message: 'Invalid key.' })

    const dynamo = new Dynamo()

    const item = await dynamo.getById(id)
    if (!item) return respond(404, { message: "Not found." })
    const s3 = new S3()
    
    key = append(join('/', item.prefix, key), '/')
    try {
        const getResult = await s3.getObject(key) // this will throw an exception if the key does not exist
        if (s3.isSuccessfulResponse(getResult)) {
            return respond(400, { message: "That key already exists." })
        }
    } catch (e) {}

    const result = await s3.putObject(key)

    const httpStatusCode = result?.$metadata?.httpStatusCode ?? 500

    const body = httpStatusCode == 200 ? { message: "Successfully created folder." } : { message: "Error creating folder." }
    const status = httpStatusCode != 200 ? httpStatusCode : 201
    return respond(status, body)
}