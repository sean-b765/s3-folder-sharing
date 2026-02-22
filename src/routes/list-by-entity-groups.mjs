import { Dynamo } from "../lib/dynamo.mjs"

export default async function(event, context, params, respond) {
    const dynamo = new Dynamo('shared-folders')
    
    const items = []
    const entityGroupIds = event.body.entityGroupIds
    for (let i = 0; i < entityGroupIds.length; i++) {
        const params = {
            // Requires a GSI based on the entityGroupId field, named 'entityGroupId-index'
            IndexName: 'entityGroupId-index',
            KeyConditionExpression: 'entityGroupId = :entityGroupId',
            ExpressionAttributeValues: { ':entityGroupId': { "S": entityGroupIds[i] } }
        }
        const result = await dynamo.query(params)
        if (result != null) items.push(...result)
    }
    return respond(200, { items })
}