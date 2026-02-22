import { Dynamo } from "../lib/dynamo.mjs"

/**
 * Preliminary check if password/2fa is required for the sharedFolder
 * @param {*} event 
 * @param {*} context 
 * @param {*} params the URL params
 */
export default async function(event, context, params, respond) {
    const { id } = params
    const dynamo = new Dynamo()
    
    const item = await dynamo.getById(id)
    if (item == null) {
        return respond(404, { message: "Not found" })
    }

    respond(200, { ...item })
}