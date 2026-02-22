import { Dynamo } from "../lib/dynamo.mjs"
import { S3 } from "../lib/s3.mjs"

/**
 * Retrieve folder contents
 * @param {*} event 
 * @param {*} context 
 * @param {*} params the URL params
 */
export default async function(event, context, params, respond) {
    const { id } = params
    const dynamo = new Dynamo()
    const s3 = new S3()
    
    const item = await dynamo.getById(id)
    if (item == null) {
        return respond(404, { message: "Not found" })
    }
    
    const contents = await s3.mapObjects(item.prefix)

    respond(200, { contents, item })
}