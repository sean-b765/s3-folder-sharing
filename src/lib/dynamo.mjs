import { DynamoDBClient, GetItemCommand, QueryCommand } from "@aws-sdk/client-dynamodb"
import { unmarshall } from '@aws-sdk/util-dynamodb'
import { isSuccess } from '../util/helpers.mjs'

export class Dynamo {
  client = null
  tableName = null

  constructor(options = {}) {
    this.tableName = process.env.TABLE_NAME
    this.client = new DynamoDBClient(options)
  }

  async isSuccessfulResponse(response) {
    return isSuccess(response)
  }

  async getById(id) {
    const command = new GetItemCommand({
      TableName: this.tableName,
      Key: {
        id: { S: id }
      }
    })
    
    try {
      const result = await this.client.send(command)
      if (result.$metadata.httpStatusCode != 200 || !result.Item) throw new Error()
      return unmarshall(result.Item)
    } catch (e) {
      return null
    }
  }

  /**
   * @param {*} params 
   * @returns {Array} items matching query params
   */
  async query(params = { KeyConditionExpression: 'field = :fieldAttr', ExpressionAttributeValues: { ':fieldAttr': '' } }) {
    const command = new QueryCommand({ ...params, TableName: this.tableName })
    try {
      const result = await this.client.send(command)
      if (result.$metadata.httpStatusCode != 200 || !result.Items) throw new Error()
      return result.Items.map(item => unmarshall(item))
    }
    catch (e) {
      console.error(e)
      return null
    }
  }
}